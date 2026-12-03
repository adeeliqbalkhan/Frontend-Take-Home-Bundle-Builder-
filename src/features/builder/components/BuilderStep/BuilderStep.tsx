import { getAssetUrl } from '@/assets';
import { Button, Caret } from '@/components/ui';
import { cx } from '@/lib/cx';
import type { Step } from '@/types/catalog';
import { ProductGrid } from '../ProductGrid/ProductGrid';
import { getStepHeaderId, getStepPanelId } from './stepIds';
import styles from './BuilderStep.module.css';

export interface BuilderStepProps {
  step: Step;
  position: number;
  totalSteps: number;
  isOpen: boolean;
  selectedCount: number;
  nextLabel: string;
  onToggle: () => void;
  onNext: () => void;
}

export function BuilderStep({
  step,
  position,
  totalSteps,
  isOpen,
  selectedCount,
  nextLabel,
  onToggle,
  onNext,
}: BuilderStepProps) {
  const headerId = getStepHeaderId(step.id);
  const panelId = getStepPanelId(step.id);

  return (
    <section className={cx(styles.step, isOpen && styles.open)} aria-labelledby={headerId}>
      <p className={styles.eyebrow}>
        Step {position} of {totalSteps}
      </p>

      <h3 className={styles.heading}>
        <button
          id={headerId}
          type="button"
          className={styles.header}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <img className={styles.icon} src={getAssetUrl(step.icon)} alt="" aria-hidden="true" />
          <span className={styles.title}>{step.title}</span>
          <span className={styles.indicator}>
            {selectedCount > 0 && (
              <span className={styles.count}>{selectedCount} selected</span>
            )}
            <Caret direction={isOpen ? 'up' : 'down'} />
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        className={styles.panel}
        data-open={isOpen}
        aria-hidden={!isOpen}
      >
        <div className={styles.panelInner}>
          <div className={styles.content}>
            <ProductGrid step={step} />
            <div className={styles.footer}>
              <Button variant="outline" onClick={onNext}>
                {nextLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
