import { getLanguageName } from '../types/Language';

/**
 * Build a translation prompt for the LLM using Qwen ChatML format
 */
export const buildTranslationPrompt = (
  text: string,
  sourceLang: string,
  targetLang: string,
): string => {
  const sourceLangName = getLanguageName(sourceLang);
  const targetLangName = getLanguageName(targetLang);

  // Use Qwen ChatML format for translation
  return `<|im_start|>system
You are a translation engine. Translate the following text from ${sourceLangName} to ${targetLangName}. Return only the translated text. Do not add commentary.<|im_end|>
<|im_start|>user
${text}<|im_end|>
<|im_start|>assistant
`;
};


