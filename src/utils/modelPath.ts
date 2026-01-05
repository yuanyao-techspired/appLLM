import RNFS from 'react-native-fs';

/**
 * Get the path to the model file in Application Support directory
 * Note: react-native-fs doesn't have direct Application Support access,
 * so we use DocumentDirectoryPath which is accessible and persistent
 */
export const getModelPath = async (): Promise<string> => {
  const modelFileName = 'qwen2.5-0.5b-instruct.gguf';
  // Use DocumentDirectoryPath - it's persistent and accessible
  // For iOS, this maps to the app's Documents directory
  const basePath = RNFS.DocumentDirectoryPath;
  const modelPath = `${basePath}/${modelFileName}`;
  
  // Ensure the directory exists
  const dirExists = await RNFS.exists(basePath);
  if (!dirExists) {
    await RNFS.mkdir(basePath);
  }
  
  return modelPath;
};

/**
 * Check if the model file exists
 */
export const modelExists = async (): Promise<boolean> => {
  try {
    const modelPath = await getModelPath();
    return await RNFS.exists(modelPath);
  } catch (error) {
    console.error('Error checking model existence:', error);
    return false;
  }
};

/**
 * Get the size of the model file in bytes
 */
export const getModelSize = async (): Promise<number | null> => {
  try {
    const modelPath = await getModelPath();
    const exists = await RNFS.exists(modelPath);
    if (!exists) {
      return null;
    }
    const stats = await RNFS.stat(modelPath);
    return stats.size;
  } catch (error) {
    console.error('Error getting model size:', error);
    return null;
  }
};

/**
 * Format file size in human-readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
};

/**
 * Delete the model file
 */
export const deleteModel = async (): Promise<boolean> => {
  try {
    const modelPath = await getModelPath();
    const exists = await RNFS.exists(modelPath);
    if (!exists) {
      return true; // Already deleted
    }
    await RNFS.unlink(modelPath);
    return true;
  } catch (error) {
    console.error('Error deleting model:', error);
    return false;
  }
};


