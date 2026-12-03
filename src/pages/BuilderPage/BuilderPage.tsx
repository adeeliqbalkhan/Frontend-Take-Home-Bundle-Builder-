import { BundleBuilder, SUMMARY_ANCHOR_ID } from '@/features/builder';
import { SystemSummary } from '@/features/summary';
import styles from './BuilderPage.module.css';

/** Two-column page: the step-by-step builder and the live review panel. */
export function BuilderPage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>Let&apos;s get started!</h1>
      <div className={styles.layout}>
        <div className={styles.builder}>
          <BundleBuilder />
        </div>
        <div className={styles.summary}>
          <SystemSummary id={SUMMARY_ANCHOR_ID} />
        </div>
      </div>
    </main>
  );
}
