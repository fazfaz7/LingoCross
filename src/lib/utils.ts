/**
 * Strip diacritical marks from Spanish text for layout purposes.
 * e.g. "árbol" -> "arbol", "niño" -> "nino"
 */
export function normalizeSpanish(word: string): string {
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

/**
 * Normalize for answer checking: strip accents + uppercase.
 * Allows students to type "a" when the answer is "á".
 */
export function normalizeForCheck(letter: string): string {
  return normalizeSpanish(letter).toUpperCase()
}
