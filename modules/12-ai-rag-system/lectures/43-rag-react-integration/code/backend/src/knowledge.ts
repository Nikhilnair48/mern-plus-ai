/**
 * SOURCE DOCUMENTS -> PASSAGES
 * This parser is deliberately specific to our six BuildWeek Markdown files.
 * Each `##` section becomes one chunk, with its document title retained for context.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export type Passage = {
  id: string;
  document: string;
  heading: string;
  text: string;
  sha256: string;
};

/**
 * Split the supplied Markdown at `##` headings. The resulting text is what
 * we embed, display as evidence, and later send to the chat model.
 */
export function readPassages(dir = './knowledge'): Passage[] {
  const files = readdirSync(dir).filter(file => /^\d\d-.*\.md$/.test(file)).sort();
  const passages: Passage[] = [];

  for (const file of files) {
    const markdown = readFileSync(join(dir, file), 'utf8');
    const title = markdown.match(/^# (.+)$/m)?.[1];
    if (!title) throw new Error(`${file}: missing # document title`);

    for (const section of markdown.split(/^## /m).slice(1)) {
      const newline = section.indexOf('\n');
      if (newline < 0) throw new Error(`${file}: malformed ## section`);
      const heading = section.slice(0, newline).trim();
      const body = section.slice(newline + 1).trim();
      // Stable identity comes from filename + heading, not the section body.
      // Editing the workshop time keeps its ID but changes the hash and vector.
      const slug = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const text = `${title}\n${heading}\n${body}`;
      passages.push({
        id: `BW-${file.slice(0, 2)}-${slug}`,
        document: file, heading, text,
        sha256: createHash('sha256').update(text).digest('hex')
      });
    }
  }
  // A fixed-size teaching corpus: fail visibly if a source or chunk goes missing.
  if (files.length !== 6 || passages.length !== 24 || new Set(passages.map(p => p.id)).size !== 24) {
    throw new Error(`BuildWeek expects six Markdown files and 24 unique passages; got ${files.length} and ${passages.length}`);
  }
  return passages;
}
