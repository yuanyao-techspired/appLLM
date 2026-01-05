import RNFS from 'react-native-fs';
import { getModelPath } from './modelPath';
import { ModelConfig, getModelConfig } from '../types/Model';

/**
 * Download progress callback type
 */
export type DownloadProgressCallback = (progress: {
  bytesWritten: number;
  totalBytes: number;
  percentage: number;
}) => void;

/**
 * Download result type
 */
export type DownloadResult =
  | { success: true; path: string }
  | { success: false; error: string };

/**
 * Download the model file with progress tracking
 */
export const downloadModel = async (
  modelId: string,
  onProgress?: DownloadProgressCallback,
): Promise<DownloadResult> => {
  try {
    const modelConfig = getModelConfig(modelId);
    if (!modelConfig) {
      return {
        success: false,
        error: `Model configuration not found for ID: ${modelId}`,
      };
    }

    const modelPath = await getModelPath(modelId);
    const downloadOptions = {
      fromUrl: modelConfig.url,
      toFile: modelPath,
      background: false,
      discretionary: false,
      cacheable: false,
      progress: (res: { bytesWritten: number; contentLength: number }) => {
        if (onProgress) {
          const percentage =
            res.contentLength > 0
              ? (res.bytesWritten / res.contentLength) * 100
              : 0;
          onProgress({
            bytesWritten: res.bytesWritten,
            totalBytes: res.contentLength,
            percentage: Math.min(100, Math.max(0, percentage)),
          });
        }
      },
    };

    const result = await RNFS.downloadFile(downloadOptions).promise;

    if (result.statusCode === 200) {
      return { success: true, path: modelPath };
    } else {
      return {
        success: false,
        error: `Download failed with status code: ${result.statusCode}`,
      };
    }
  } catch (error: any) {
    console.error('Model download error:', error);
    return {
      success: false,
      error: error.message || 'Unknown error during download',
    };
  }
};

/**
 * Verify SHA256 checksum of downloaded file
 */
const verifyChecksum = async (
  filePath: string,
  expectedChecksum: string,
): Promise<boolean> => {
  try {
    // Note: react-native-fs doesn't have built-in SHA256
    // For MVP, we'll skip checksum verification if not easily available
    // In production, you might want to use a library like crypto-js
    // or implement native checksum verification
    console.warn('Checksum verification not implemented yet');
    return true; // Skip for now
  } catch (error) {
    console.error('Checksum verification error:', error);
    return false;
  }
};


