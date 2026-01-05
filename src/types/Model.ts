/**
 * Model configuration type
 */
export interface ModelConfig {
  id: string;
  name: string;
  description: string;
  url: string;
  fileName: string;
  size: string; // Human-readable size (e.g., "429 MB")
  quantization: string; // e.g., "4-bit Q4_0"
}

/**
 * Available models
 */
export const AVAILABLE_MODELS: ModelConfig[] = [
  {
    id: 'qwen2.5-0.5b',
    name: 'Qwen2.5-0.5B-Instruct',
    description: 'Small, fast model for quick translations',
    url: 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_0.gguf',
    fileName: 'qwen2.5-0.5b-instruct-q4_0.gguf',
    size: '~429 MB',
    quantization: '4-bit Q4_0',
  },
  {
    id: 'qwen3-1.7b',
    name: 'Qwen3-1.7B',
    description: 'Larger model with better quality (slower)',
    url: 'https://huggingface.co/QuantFactory/Qwen3-1.7B-GGUF/resolve/main/Qwen3-1.7B.Q4_0.gguf',
    fileName: 'qwen3-1.7b-q4_0.gguf',
    size: '~1.23 GB',
    quantization: '4-bit Q4_0',
  },
];

/**
 * Get model config by ID
 */
export const getModelConfig = (modelId: string): ModelConfig | undefined => {
  return AVAILABLE_MODELS.find((model) => model.id === modelId);
};

/**
 * Get default model ID
 */
export const DEFAULT_MODEL_ID = 'qwen2.5-0.5b';
