import { getLanguageName } from '../types/Language';

/**
 * Build a translation prompt for the LLM
 */
export const buildTranslationPrompt = (
  text: string,
  sourceLang: string,
  targetLang: string,
): string => {
  const sourceLangName = getLanguageName(sourceLang);
  const targetLangName = getLanguageName(targetLang);

  return `You are a translation engine.
Translate the following text from ${sourceLangName} to ${targetLangName}.
Return only the translated text. Do not add commentary.

Text:
"""
${text}
"""`;
};
