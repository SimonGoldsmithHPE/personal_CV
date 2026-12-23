/**
 * Joins “I” to the word after it with a space that never breaks, so that it isn’t left behind at
 * the end of a line. Takes any mixture of text, lists and objects, and returns the same shape.
 */
export function typeset<T>(words: T): T {
  if (typeof words === "string") return words.replace(/\bI /g, "I\u00a0") as T;
  if (Array.isArray(words)) return words.map(typeset) as T;
  if (typeof words !== "object" || words === null) return words;
  return Object.fromEntries(Object.entries(words).map(([key, value]) => [key, typeset(value)])) as T;
}
