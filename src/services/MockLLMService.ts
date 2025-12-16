/**
 * Mock LLM Service for Phase 1
 * Returns fake translated text with a delay to simulate real translation
 */

export class MockLLMService {
  /**
   * Mock translation function
   * Simulates translation by returning a formatted mock result
   */
  async translate(
    text: string,
    sourceLang: string,
    targetLang: string,
  ): Promise<string> {
    // Simulate network/processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

    // Return mock translated text
    return `[Mock Translation from ${sourceLang} to ${targetLang}]\n${text}`;
  }

  /**
   * Check if model is loaded (always true for mock)
   */
  isModelLoaded(): boolean {
    return true;
  }
}

export const mockLLMService = new MockLLMService();
