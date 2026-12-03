import { ToastProvider } from '@/components/ui';
import { ConfiguratorProvider } from '@/features/configurator';
import { useCatalog } from '@/hooks/useCatalog';
import { BuilderPage } from '@/pages/BuilderPage/BuilderPage';
import { AppStatus } from './AppStatus';

export function App() {
  const catalog = useCatalog();

  if (catalog.status === 'loading') {
    return <AppStatus title="Loading your system…" />;
  }

  if (catalog.status === 'error') {
    return (
      <AppStatus
        title="We couldn't load the products."
        message={catalog.error.message}
        actionLabel="Try again"
        onAction={catalog.retry}
      />
    );
  }

  return (
    <ToastProvider>
      <ConfiguratorProvider index={catalog.index}>
        <BuilderPage />
      </ConfiguratorProvider>
    </ToastProvider>
  );
}
