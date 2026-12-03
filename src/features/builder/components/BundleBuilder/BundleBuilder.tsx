import { useCallback } from 'react';
import { useConfigurator, selectStepSelectedCount } from '@/features/configurator';
import { BuilderStep } from '../BuilderStep/BuilderStep';
import { getStepHeaderId } from '../BuilderStep/stepIds';
import styles from './BundleBuilder.module.css';

export const SUMMARY_ANCHOR_ID = 'system-summary';

const focusElement = (id: string) => {
  // Wait for the expand transition to start so scrolling lands on the final layout.
  window.requestAnimationFrame(() => {
    const element = document.getElementById(id);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  });
};

/** The left column: a single-open accordion of build steps. */
export function BundleBuilder() {
  const { index, state, actions } = useConfigurator();
  const { steps } = index.catalog;

  const goToNext = useCallback(
    (position: number) => {
      const nextStep = steps[position + 1];
      if (nextStep) {
        actions.openStep(nextStep.id);
        focusElement(getStepHeaderId(nextStep.id));
      } else {
        actions.openStep(null);
        focusElement(SUMMARY_ANCHOR_ID);
      }
    },
    [actions, steps],
  );

  return (
    <div className={styles.builder}>
      {steps.map((step, position) => {
        const nextStep = steps[position + 1];
        return (
          <BuilderStep
            key={step.id}
            step={step}
            position={position + 1}
            totalSteps={steps.length}
            isOpen={state.openStepId === step.id}
            selectedCount={selectStepSelectedCount(state, index, step)}
            nextLabel={nextStep ? `Next: ${nextStep.title}` : 'Next: Review your system'}
            onToggle={() => actions.toggleStep(step.id)}
            onNext={() => goToNext(position)}
          />
        );
      })}
    </div>
  );
}
