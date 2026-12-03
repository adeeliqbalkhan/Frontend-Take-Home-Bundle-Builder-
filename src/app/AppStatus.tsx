import { Button } from '@/components/ui';
import styles from './AppStatus.module.css';

interface AppStatusProps {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Full-page loading / error state. */
export function AppStatus({ title, message, actionLabel, onAction }: AppStatusProps) {
  return (
    <main className={styles.status} role={onAction ? 'alert' : 'status'} aria-live="polite">
      <p className={styles.title}>{title}</p>
      {message && <p className={styles.message}>{message}</p>}
      {actionLabel && onAction && (
        <Button variant="outline" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </main>
  );
}
