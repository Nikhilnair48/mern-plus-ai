/**
 * THE FOUR RAG STEPS STUDENTS COMPLETE IN THE LEARNER STARTER.
 * Ingestion runs separately from question answering; this file joins the
 * prebuilt parser, Ollama adapter, LanceDB adapter and Express server.
 */
import { readPassages } from './knowledge.ts';
import { embed, generate, EMBED_MODEL } from './ollama.ts';
import { savePassages, searchPassages, type Hit } from './database.ts';

export const UNKNOWN = 'The BuildWeek documents do not provide that information.';

/** STEP 1 (Slides 18–27): INGEST once, or again after document edits. */
export async function indexKnowledge(): Promise<number> {
  const passages = readPassages(); // six Markdown files -> 24 passages
  // MiniLM gives one vector per passage. Batch eight at a time for this demo;
  // preserve ordering so vectors[i] still belongs to passages[i].
  const vectors: number[][] = [];
  for (let start = 0; start < passages.length; start += 8) {
    const batch = passages.slice(start, start + 8);
    vectors.push(...await embed(batch.map(p => p.text)));
  }
  await savePassages(passages.map((passage, i) => ({
    ...passage, vector: vectors[i], embedding_model: EMBED_MODEL
  })));
  return passages.length;
}

/** STEP 2 (Slides 29–37): SEARCH the existing index; do not re-embed the corpus. */
export async function retrieve(question: string, k = 5): Promise<Hit[]> {
  if (!question.trim()) throw new Error('Question cannot be empty');
  const [vector] = await embed([question]); // same model as document embeddings
  return searchPassages(vector, k); // L2: smaller distance = closer
}

/**
 * STEP 3 (Slides 39–42): Build readable, source-labelled context from hits.
 * Keep whole passages and account for separators in the CHARACTER budget;
 * this does not check relevance or guarantee that a source supports an answer.
 */
export function buildContext(hits: Hit[], maxChars = 7000): { text: string; included: Hit[] } {
  const blocks: string[] = [];
  const included: Hit[] = [];
  let used = 0;
  for (const hit of hits) {
    const block = `[SOURCE ${hit.id}]\n${hit.text}\n[END SOURCE]`;
    const separator = blocks.length ? '\n\n' : '';
    if (used + separator.length + block.length > maxChars) continue;
    blocks.push(block);
    included.push(hit);
    used += separator.length + block.length;
  }
  return { text: blocks.join('\n\n'), included };
}

/** Return the exact passages included in the model context, not a second search. */
export function contextSources(included: Hit[]) {
  return included.map(({ id, document, heading, text, distance }) => ({
    id, document, heading, text, distance
  }));
}

/** Retrieve -> assemble evidence -> ask Qwen. */
export async function answerQuestion(question: string) {
  const hits = await retrieve(question);
  const { text, included } = buildContext(hits);
  const answer = text ? await generate(question, text) : UNKNOWN;
  return {
    question, answer,
    // A simple display label only. 'generated' does NOT mean independently verified.
    status: answer.includes(UNKNOWN) ? 'no_evidence' : 'generated',
    retrieved_sources: contextSources(included),
    warning: 'Retrieved passages are candidates, not independently verified proof of the answer.'
  };
}
