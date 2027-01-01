// "code blox fruit" is something people type, not a name of the game. Unicode-aware edges: \b would split "mã"
const SEARCH_PHRASE = /(?<![\p{L}\p{N}])(?:codes?|giftcodes?|gift codes?|mã)(?![\p{L}\p{N}])/iu;

/** Other names worth showing: not the page's own name again, not a search phrase, each once. */
export function otherNames(name: string, altNames: string[]): string[] {
  const seen = new Set([name.trim().toLowerCase()]);
  return altNames
    .map((a) => a.trim().normalize('NFC'))
    .filter((a) => a && !SEARCH_PHRASE.test(a) && !seen.has(a.toLowerCase()) && !!seen.add(a.toLowerCase()));
}
