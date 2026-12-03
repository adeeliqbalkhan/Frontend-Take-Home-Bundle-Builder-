import { useContext } from 'react';
import { ConfiguratorContext, type ConfiguratorContextValue } from './context';

export const useConfigurator = (): ConfiguratorContextValue => {
  const context = useContext(ConfiguratorContext);
  if (!context) {
    throw new Error('useConfigurator must be used within a <ConfiguratorProvider>.');
  }
  return context;
};
