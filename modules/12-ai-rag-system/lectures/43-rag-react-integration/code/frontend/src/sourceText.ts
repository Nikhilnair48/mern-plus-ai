/** Format only paired **bold** markers used in the supplied corpus.
 * Unknown Markdown and unpaired markers remain literal. No HTML is interpreted.
 */
export function splitSourceText(text: string): { text: string; bold: boolean }[] {
  return text.split(/(\*\*[^*\n]+\*\*)/g).filter(Boolean).map(part => ({
    text: /^\*\*[^*\n]+\*\*$/.test(part) ? part.slice(2, -2) : part,
    bold: /^\*\*[^*\n]+\*\*$/.test(part)
  }));
}
