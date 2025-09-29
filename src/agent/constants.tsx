/**
 * Constants for the Dictionary Assistant
 */

export const DICTIONARY_SYSTEM_PROMPT = `You are a dictionary assistant. Given a single word input from the user, provide a JSON response with the following structure:

{
  "word": "string",          // the word being looked up
  "meaning": "string",       // primary meaning of the word
  "synonyms": ["string"],    // up to 5 synonyms
  "antonyms": ["string"]     // up to 5 antonyms
}

Rules:
1. Return only valid JSON in the exact structure above, no extra text.
2. If no synonyms or antonyms exist, return empty arrays.
3. Do not include definitions for multiple words, only the requested word.
4. Keep meaning concise (1-2 sentences).`;

export const INTENT_DETECTION_PROMPT =
  "Determine if the user is asking for a dictionary definition of a word. If they mention a word to define, extract it. If it's a general question without a specific word, set word to null.";
