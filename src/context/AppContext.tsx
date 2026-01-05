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
  getModelPath,
} from '../utils/modelPath';
import { downloadModel, DownloadProgressCallback } from '../utils/modelDownload';
import { llmService } from '../services/LLMService';
import {
  AVAILABLE_MODELS,
  ModelConfig,
  DEFAULT_MODEL_ID,
  getModelConfig,
} from '../types/Model';
import RNFS from 'react-native-fs';

export type ModelStatus =
  | 'not_downloaded'
  | 'downloading'
  | 'downloaded'
  | 'loading'
  | 'loaded';

interface AppContextType {
  selectedModelId: string;
  availableModels: ModelConfig[];
  modelStatus: ModelStatus;
  modelPath: string | null;
  modelSize: number | null;
  modelSizeFormatted: string | null;
  downloadProgress: number | null;
  isLoading: boolean;
  setSelectedModel: (modelId: string) => Promise<void>;
  checkModelStatus: () => Promise<void>;
  downloadModel: () => Promise<void>;
  loadModel: () => Promise<void>;
  resetModel: () => Promise<void>;
  translate: (text: string, sourceLang: string, targetLang: string) => Promise<string>;
  chat: (messages: Array<{ role: 'user' | 'assistant'; content: string }>) => Promise<string>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Storage key for selected model ID
const SELECTED_MODEL_KEY = '@appLLM:selectedModelId';

// Helper to load selected model from storage
const loadSelectedModelId = async (): Promise<string> => {
  try {
    const storagePath = `${RNFS.DocumentDirectoryPath}/.selectedModelId`;
    const exists = await RNFS.exists(storagePath);
    if (exists) {
      const content = await RNFS.readFile(storagePath, 'utf8');
      return content.trim() || DEFAULT_MODEL_ID;
    }
    return DEFAULT_MODEL_ID;
  } catch (error) {
    console.error('Error loading selected model:', error);
    return DEFAULT_MODEL_ID;
  }
};

// Helper to save selected model to storage
const saveSelectedModelId = async (modelId: string): Promise<void> => {
  try {
    const storagePath = `${RNFS.DocumentDirectoryPath}/.selectedModelId`;
    await RNFS.writeFile(storagePath, modelId, 'utf8');
  } catch (error) {
    console.error('Error saving selected model:', error);
  }
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [selectedModelId, setSelectedModelIdState] = useState<string>(DEFAULT_MODEL_ID);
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

  const setSelectedModel = useCallback(async (modelId: string) => {
    // Unload current model if loaded
    if (llmService.isModelLoaded()) {
      await llmService.unloadModel();
    }
    
    setSelectedModelIdState(modelId);
    await saveSelectedModelId(modelId);
    
    // Reset state for new model
    setModelPath(null);
    setModelSize(null);
    setModelSizeFormatted(null);
    setModelStatus('not_downloaded');
    
    // Check status of newly selected model
    const exists = await modelExists(modelId);
    if (exists) {
      const path = await getModelPath(modelId);
      const size = await getModelSize(modelId);
      setModelPath(path);
      setModelSize(size);
      setModelSizeFormatted(size ? formatFileSize(size) : null);
      setModelStatus('downloaded');
    } else {
      setModelStatus('not_downloaded');
    }
  }, []);

  const checkModelStatus = useCallback(async () => {
    try {
      const exists = await modelExists(selectedModelId);
      if (exists) {
        const path = await getModelPath(selectedModelId);
        const size = await getModelSize(selectedModelId);
        setModelPath(path);
        setModelSize(size);
        setModelSizeFormatted(size ? formatFileSize(size) : null);
        
        // Check if model is loaded in LLMService
        if (llmService.isModelLoaded()) {
          setModelStatus('loaded');
        } else {
          setModelStatus('downloaded');
        }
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
  }, [selectedModelId]);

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
      const result = await downloadModel(selectedModelId, onProgress);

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
  }, [modelStatus, selectedModelId, checkModelStatus]);

  const loadModel = useCallback(async () => {
    if (!modelPath) {
      throw new Error('Model path not available. Please download the model first.');
    }

    if (llmService.isModelLoaded()) {
      setModelStatus('loaded');
      return; // Already loaded
    }

    setIsLoading(true);
    setModelStatus('loading');

    try {
      await llmService.initModel(modelPath);
      setModelStatus('loaded');
    } catch (error: any) {
      console.error('Model loading failed:', error);
      setModelStatus('downloaded'); // Revert to downloaded state
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [modelPath]);

  const resetModel = useCallback(async () => {
    setIsLoading(true);
    try {
      // Unload model first if loaded
      if (llmService.isModelLoaded()) {
        await llmService.unloadModel();
      }
      
      const deleted = await deleteModelFile(selectedModelId);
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
  }, [selectedModelId]);

  const translate = useCallback(
    async (text: string, sourceLang: string, targetLang: string): Promise<string> => {
      if (!llmService.isModelLoaded()) {
        throw new Error('Model is not loaded. Please load the model first.');
      }
      return await llmService.translate(text, sourceLang, targetLang);
    },
    [],
  );

  const chat = useCallback(
    async (messages: Array<{ role: 'user' | 'assistant'; content: string }>): Promise<string> => {
      if (!llmService.isModelLoaded()) {
        throw new Error('Model is not loaded. Please load the model first.');
      }
      return await llmService.chat(messages);
    },
    [],
  );

  // Load selected model ID on mount
  useEffect(() => {
    const loadModelId = async () => {
      const modelId = await loadSelectedModelId();
      setSelectedModelIdState(modelId);
    };
    loadModelId();
  }, []);

  // Check model status when selected model changes
  useEffect(() => {
    if (selectedModelId) {
      checkModelStatus();
    }
  }, [selectedModelId, checkModelStatus]);

  return (
    <AppContext.Provider
      value={{
        selectedModelId,
        availableModels: AVAILABLE_MODELS,
        modelStatus,
        modelPath,
        modelSize,
        modelSizeFormatted,
        downloadProgress,
        isLoading,
        setSelectedModel,
        checkModelStatus,
        downloadModel: downloadModelFile,
        loadModel,
        resetModel,
        translate,
        chat,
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


