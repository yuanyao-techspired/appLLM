import RNFS from 'react-native-fs';
import { getModelPath } from './modelPath';

/**
 * Model download configuration
 * Qwen2.5-0.5B-Instruct GGUF model (4-bit quantization, ~429 MB)
 * Direct download URL from Hugging Face
 */
export const MODEL_URL =
  'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_0.gguf';

/**
 * Expected SHA256 checksum (optional - set to null if not available)
 * Note: Checksum verification not yet implemented - will skip for now
 */
export const MODEL_CHECKSUM: string | null = null;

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
  onProgress?: DownloadProgressCallback,
): Promise<DownloadResult> => {
  try {
    const modelPath = await getModelPath();
    const downloadOptions = {
      fromUrl: MODEL_URL,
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
      // Verify checksum if provided
      if (MODEL_CHECKSUM) {
        const isValid = await verifyChecksum(modelPath, MODEL_CHECKSUM);
        if (!isValid) {
          // Delete invalid file
          await RNFS.unlink(modelPath);
          return {
            success: false,
            error: 'Checksum verification failed. File may be corrupted.',
          };
        }
      }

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


