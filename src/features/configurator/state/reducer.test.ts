import { describe, expect, it } from 'vitest';
import catalogJson from '@/data/catalog.json';
import { createCatalogIndex, toLineKey } from '@/lib/catalog';
import type { Catalog } from '@/types/catalog';
import { createConfiguratorReducer, createSeedState, normalizeState } from './reducer';
import { selectStepSelectedCount, selectSummary } from './selectors';

const index = createCatalogIndex(catalogJson as Catalog);
const reducer = createConfiguratorReducer(index);
const camV4 = 'wyze-cam-v4';

describe('seed state', () => {
  it('matches the design: 2 cameras selected, step 1 open', () => {
    const state = createSeedState(index);
    const camerasStep = index.stepsById.get('cameras')!;
    expect(state.openStepId).toBe('cameras');
    expect(selectStepSelectedCount(state, index, camerasStep)).toBe(2);
    expect(state.quantities[toLineKey(camV4, 'white')]).toBe(1);
    expect(state.quantities[toLineKey('wyze-cam-pan-v3', 'white')]).toBe(2);
  });

  it('pre-populates sensors, accessory and plan in the summary with exact design totals', () => {
    const summary = selectSummary(createSeedState(index), index);
    expect(summary.groups.map((group) => group.category.id)).toEqual([
      'cameras',
      'sensors',
      'accessories',
      'plan',
    ]);
    const camPan = summary.groups[0]!.lines.find((line) => line.product.id === 'wyze-cam-pan-v3')!;
    expect(camPan.compareAtTotal).toBe(57.98);
    expect(camPan.total).toBe(47.98);
    expect(summary.totals.compareAtSubtotal).toBe(238.81);
    expect(summary.totals.total).toBe(187.89);
    expect(summary.totals.savings).toBe(50.92);
    expect(summary.totals.monthly).toBe(19.19);
  });
});

describe('variant quantities', () => {
  it('tracks each variant separately and keeps inactive variants in the summary', () => {
    let state = createSeedState(index);
    // Add one more White (now 2), switch to Black, add 1 Black.
    state = reducer(state, { type: 'quantity/set', productId: camV4, variantId: 'white', quantity: 2 });
    state = reducer(state, { type: 'variant/select', productId: camV4, variantId: 'black' });

    expect(state.activeVariants[camV4]).toBe('black');
    expect(state.quantities[toLineKey(camV4, 'black')]).toBeUndefined();
    expect(state.quantities[toLineKey(camV4, 'white')]).toBe(2);

    state = reducer(state, { type: 'quantity/set', productId: camV4, variantId: 'black', quantity: 1 });
    const cameraLines = selectSummary(state, index).groups[0]!.lines.filter((l) => l.product.id === camV4);
    expect(cameraLines.map((line) => [line.variant?.id, line.quantity])).toEqual([
      ['white', 2],
      ['black', 1],
    ]);
    expect(cameraLines.every((line) => line.showVariantLabel)).toBe(true);

    // Distinct products, not variants, drive the counter.
    expect(selectStepSelectedCount(state, index, index.stepsById.get('cameras')!)).toBe(2);
  });

  it('removes a line when its quantity reaches zero', () => {
    let state = createSeedState(index);
    state = reducer(state, { type: 'quantity/set', productId: camV4, variantId: 'white', quantity: 0 });
    expect(state.quantities[toLineKey(camV4, 'white')]).toBeUndefined();
  });

  it('ignores unknown variants and clamps quantities', () => {
    const state = createSeedState(index);
    expect(reducer(state, { type: 'quantity/set', productId: camV4, variantId: 'pink', quantity: 3 })).toBe(state);
    const clamped = reducer(state, { type: 'quantity/set', productId: camV4, variantId: 'grey', quantity: 999 });
    expect(clamped.quantities[toLineKey(camV4, 'grey')]).toBe(10);
  });
});

describe('locked and single-select products', () => {
  it('does not allow the required hub quantity to change', () => {
    const state = createSeedState(index);
    const next = reducer(state, { type: 'quantity/set', productId: 'wyze-sense-hub', quantity: 0 });
    expect(next).toBe(state);
  });

  it('selecting a plan replaces the previous plan', () => {
    let state = createSeedState(index);
    state = reducer(state, { type: 'product/selectSingle', productId: 'cam-plus' });
    expect(state.quantities[toLineKey('cam-plus')]).toBe(1);
    expect(state.quantities[toLineKey('cam-unlimited')]).toBeUndefined();
  });
});

describe('accordion', () => {
  it('toggles the open step', () => {
    let state = createSeedState(index);
    state = reducer(state, { type: 'step/toggle', stepId: 'cameras' });
    expect(state.openStepId).toBeNull();
    state = reducer(state, { type: 'step/toggle', stepId: 'plan' });
    expect(state.openStepId).toBe('plan');
  });
});

describe('totals', () => {
  it('computes totals in cents without floating point drift', () => {
    const state = normalizeState(index, {
      quantities: {
        [toLineKey(camV4, 'white')]: 3,
        [toLineKey('wyze-sense-hub')]: 1,
      },
    });
    const { totals } = selectSummary(state, index);
    expect(totals.subtotal).toBe(83.94);
    expect(totals.compareAtSubtotal).toBe(137.86); // 3 × 35.98 + 29.92
    expect(totals.savings).toBe(53.92);
    expect(totals.shippingCost).toBe(0);
    expect(totals.total).toBe(83.94);
  });
});
