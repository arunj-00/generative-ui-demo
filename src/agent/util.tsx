/**
 * Utility functions for the Dictionary Assistant
 */

export interface DictionaryResponse {
  word: string;
  meaning: string;
  synonyms: string[];
  antonyms: string[];
}

/**
 * Parses the JSON response from the LLM for dictionary lookup
 * @param content The raw content from the model response
 * @returns Parsed DictionaryResponse or null if invalid
 */
export const parseDictionaryResponse = (
  content: string,
): DictionaryResponse | null => {
  try {
    const parsed = JSON.parse(content);
    // Validate structure
    if (
      typeof parsed.word === "string" &&
      typeof parsed.meaning === "string" &&
      Array.isArray(parsed.synonyms) &&
      Array.isArray(parsed.antonyms)
    ) {
      return parsed as DictionaryResponse;
    }
    return null;
  } catch (error) {
    console.error("Failed to parse dictionary response:", error);
    return null;
  }
};
