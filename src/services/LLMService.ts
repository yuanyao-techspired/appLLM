import { initLlama } from 'llama.rn';
import { buildTranslationPrompt } from '../utils/prompts';
import RNFS from 'react-native-fs';

// Type definitions for llama.rn (may need adjustment based on actual package)
type LlamaContext = any;
type LlamaContextParams = {
  model: string;
  use_mlock?: boolean;
  n_ctx?: number;
  n_gpu_layers?: number;
  n_threads?: number;
  verbose?: boolean;
};

export interface LLMService {
  initModel(modelPath: string): Promise<void>;
  translate(text: string, sourceLang: string, targetLang: string): Promise<string>;
  chat(messages: Array<{ role: 'user' | 'assistant'; content: string }>): Promise<string>;
  isModelLoaded(): boolean;
  unloadModel(): Promise<void>;
}

class LLMServiceImpl implements LLMService {
  private context: LlamaContext | null = null;
  private isLoaded: boolean = false;

  /**
   * Initialize the LLM model
   */
  async initModel(modelPath: string): Promise<void> {
    try {
      // Check if model file exists
      const exists = await RNFS.exists(modelPath);
      if (!exists) {
        throw new Error(`Model file not found at path: ${modelPath}`);
      }

      // Unload existing model if any
      if (this.context) {
        await this.unloadModel();
      }

      // Initialize llama with configuration optimized for iOS Metal
      const params: LlamaContextParams = {
        model: modelPath,
        use_mlock: true,
        n_ctx: 2048,
        n_gpu_layers: 99, // Use Metal GPU acceleration on iOS
        n_threads: 4, // Number of CPU threads
        verbose: false,
      };

      this.context = await initLlama(params);
      this.isLoaded = true;
    } catch (error: any) {
      this.isLoaded = false;
      this.context = null;
      throw new Error(`Failed to initialize model: ${error.message}`);
    }
  }

  /**
   * Translate text using the loaded model
   */
  async translate(
    text: string,
    sourceLang: string,
    targetLang: string,
  ): Promise<string> {
    if (!this.context || !this.isLoaded) {
      throw new Error('Model is not loaded. Please initialize the model first.');
    }

    try {
      // Build translation prompt
      const prompt = buildTranslationPrompt(text, sourceLang, targetLang);

      // Generate translation with proper stop sequences for Qwen
      const stopWords = [
        '<|im_end|>',  // Primary stop token for Qwen
        '<|endoftext|>',
        '<|im_start|>', // Stop if model tries to start a new turn
        '</s>',
      ];
      
      const result = await this.context.completion({
        prompt: prompt,
        n_predict: 256, // Maximum tokens to generate
        stop: stopWords,
        temperature: 0.1, // Low temperature for deterministic translation
        top_p: 0.9,
      });

      // Extract translated text from result
      let translatedText = result.text.trim();

      // Clean up the output - remove any ChatML tokens and prompt artifacts
      translatedText = translatedText
        .replace(/^<\|im_start\|>assistant\s*/i, '')
        .replace(/<\|im_end\|>.*$/g, '') // Remove any trailing im_end tokens
        .replace(/<\|im_start\|>.*$/g, '') // Remove any new turn attempts
        .replace(/^You are a translation engine\.\s*/i, '')
        .replace(/^Translate the following text.*?:\s*/i, '')
        .trim();

      // If the output is empty or seems invalid, return original text with error note
      if (!translatedText || translatedText.length === 0) {
        throw new Error('Translation produced empty result');
      }

      return translatedText;
    } catch (error: any) {
      throw new Error(`Translation failed: ${error.message}`);
    }
  }

  /**
   * Chat with the model using a conversation history
   * Uses Qwen2.5 ChatML format with <|im_start|> and <|im_end|> tokens
   */
  async chat(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  ): Promise<string> {
    if (!this.context || !this.isLoaded) {
      throw new Error('Model is not loaded. Please initialize the model first.');
    }

    try {
      // Build chat prompt using Qwen2.5 ChatML format
      // Qwen models require <|im_start|> and <|im_end|> tokens for proper formatting
      let prompt = '<|im_start|>system\nYou are a helpful assistant. Please respond to the user in a friendly and helpful manner.<|im_end|>\n';
      
      // Add conversation history in ChatML format
      for (const msg of messages) {
        if (msg.role === 'user') {
          prompt += `<|im_start|>user\n${msg.content}<|im_end|>\n`;
        } else {
          prompt += `<|im_start|>assistant\n${msg.content}<|im_end|>\n`;
        }
      }
      
      // Add final assistant prompt (model will generate after this)
      prompt += '<|im_start|>assistant\n';

      // Generate response with proper stop sequences for Qwen
      // <|im_end|> is the primary stop token for Qwen ChatML format
      const stopWords = [
        '<|im_end|>',  // Primary stop token for Qwen
        '<|endoftext|>',
        '<|im_start|>', // Stop if model tries to start a new turn
        '</s>',
      ];
      
      const result = await this.context.completion({
        prompt: prompt,
        n_predict: 256, // Reduced to prevent excessive repetition
        stop: stopWords,
        temperature: 0.7, // Higher temperature for more natural conversation
        top_p: 0.9,
      });

      // Extract response text
      let responseText = result.text.trim();

      // Clean up the output - remove any remaining ChatML tokens
      responseText = responseText
        .replace(/^<\|im_start\|>assistant\s*/i, '')
        .replace(/<\|im_end\|>.*$/g, '') // Remove any trailing im_end tokens
        .replace(/<\|im_start\|>.*$/g, '') // Remove any new turn attempts
        .trim();

      // If the output is empty, return a default message
      if (!responseText || responseText.length === 0) {
        throw new Error('Chat produced empty result');
      }

      return responseText;
    } catch (error: any) {
      throw new Error(`Chat failed: ${error.message}`);
    }
  }

  /**
   * Check if model is loaded
   */
  isModelLoaded(): boolean {
    return this.isLoaded && this.context !== null;
  }

  /**
   * Unload the model and free resources
   */
  async unloadModel(): Promise<void> {
    try {
      // Note: llama.rn may not have explicit unload method
      // Setting context to null should allow garbage collection
      this.context = null;
      this.isLoaded = false;
    } catch (error: any) {
      console.error('Error unloading model:', error);
      // Continue anyway - reset state
      this.context = null;
      this.isLoaded = false;
    }
  }
}

// Export singleton instance
export const llmService = new LLMServiceImpl();


