import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import {
  modelExists,
  getModelSize,
  formatFileSize,
  deleteModel as deleteModelFile,
} from '../utils/modelPath';
import { downloadModel, DownloadProgressCallback } from '../utils/modelDownload';

export type ModelStatus =
  | 'not_downloaded'
  | 'downloading'
  | 'downloaded'
  | 'loaded';

interface AppContextType {
  modelStatus: ModelStatus;
  modelPath: string | null;
  modelSize: number | null;
  modelSizeFormatted: string | null;
  downloadProgress: number | null;
  isLoading: boolean;
  checkModelStatus: () => Promise<void>;
  downloadModel: () => Promise<void>;
  resetModel: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [modelStatus, setModelStatus] = useState<ModelStatus>('not_downloaded');
  const [modelPath, setModelPath] = useState<string | null>(null);
  const [modelSize, setModelSize] = useState<number | null>(null);
  const [modelSizeFormatted, setModelSizeFormatted] = useState<string | null>(
    null,
  );
  const [downloadProgress, setDownloadProgress] = useState<number | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);

  const checkModelStatus = useCallback(async () => {
    try {
      const exists = await modelExists();
      if (exists) {
        const size = await getModelSize();
        setModelSize(size);
        setModelSizeFormatted(size ? formatFileSize(size) : null);
        setModelStatus('downloaded');
        // Model path will be set when needed
      } else {
        setModelStatus('not_downloaded');
        setModelSize(null);
        setModelSizeFormatted(null);
        setModelPath(null);
      }
    } catch (error) {
      console.error('Error checking model status:', error);
      setModelStatus('not_downloaded');
    }
  }, []);

  const downloadModelFile = useCallback(async () => {
    if (modelStatus === 'downloading') {
      return; // Already downloading
    }

    setIsLoading(true);
    setModelStatus('downloading');
    setDownloadProgress(0);

    const onProgress: DownloadProgressCallback = (progress) => {
      setDownloadProgress(progress.percentage);
    };

    try {
      const result = await downloadModel(onProgress);

      if (result.success) {
        setModelPath(result.path);
        await checkModelStatus(); // Refresh status to get file size
        setModelStatus('downloaded');
      } else {
        setModelStatus('not_downloaded');
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error('Model download failed:', error);
      setModelStatus('not_downloaded');
      throw error;
    } finally {
      setIsLoading(false);
      setDownloadProgress(null);
    }
  }, [modelStatus, checkModelStatus]);

  const resetModel = useCallback(async () => {
    setIsLoading(true);
    try {
      const deleted = await deleteModelFile();
      if (deleted) {
        setModelStatus('not_downloaded');
        setModelPath(null);
        setModelSize(null);
        setModelSizeFormatted(null);
      } else {
        throw new Error('Failed to delete model file');
      }
    } catch (error: any) {
      console.error('Model reset failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Check model status on mount
  useEffect(() => {
    checkModelStatus();
  }, [checkModelStatus]);

  return (
    <AppContext.Provider
      value={{
        modelStatus,
        modelPath,
        modelSize,
        modelSizeFormatted,
        downloadProgress,
        isLoading,
        checkModelStatus,
        downloadModel: downloadModelFile,
        resetModel,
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
