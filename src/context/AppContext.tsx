import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AppContextType {
  modelStatus: 'not_downloaded' | 'downloaded' | 'loaded';
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [modelStatus] = useState<'not_downloaded' | 'downloaded' | 'loaded'>(
    'not_downloaded',
  );

  return (
    <AppContext.Provider
      value={{
        modelStatus,
      }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
