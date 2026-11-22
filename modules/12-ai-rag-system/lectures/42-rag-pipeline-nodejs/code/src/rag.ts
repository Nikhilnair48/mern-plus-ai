import { readPassages } from './knowledge.ts';
import { embed, generate, EMBED_MODEL } from './ollama.ts';
import { savePassages, searchPassages, type Hit } from './database.ts';

export const UNKNOWN = 'The BuildWeek documents do not provide that information.';

/** TODO 1 — Slides 18–26: Convert the 24 passages into stored vectors. */
export async function indexKnowledge(): Promise<number> {
  const passages = readPassages();
  const vectors: number[][] = [];
  for (let start = 0; start < passages.length; start += 8) {
    const batch = passages.slice(start, start + 8);
    vectors.push(...await embed(batch.map(p => p.text)));
  }

  await savePassages(passages.map((passage, i) => ({
    ...passage,
    vector: vectors[i],
    embedding_model: EMBED_MODEL
  })));

  return passages.length;
  
  // TODO: embed the passage texts in batches of 8.
  // TODO: save each passage together with its vector and EMBED_MODEL.
  // TODO: return the number of passages.
  // throw new Error('TODO 1: complete indexKnowledge in src/rag.ts');
}

/** TODO 2 — Slides 29–37: Embed a question and search the stored vectors. */
export async function retrieve(question: string, k = 5): Promise<Hit[]> {
  if (!question.trim()) throw new Error('Question cannot be empty');
  const [vector] = await embed([question]);
  return searchPassages(vector, k);
  // TODO: embed [question] with the SAME model used for the documents.
  // TODO: pass the vector to searchPassages(vector, k).
  // throw new Error('TODO 2: complet//e retrieve in src/rag.ts');
}

/** TODO 3 — Slides 39–42: Add source labels and stay within the context size. */
export function buildContext(hits: Hit[], maxChars = 7000): { text: string; included: Hit[] } {
  const blocks: string[] = [];
  const included: Hit[] = [];
  let used = 0;
  for (const hit of hits) {
    const block = `[SOURCE] ${hit.id}\n${hit.text}[END SOURCE]`;
    const separator = blocks.length ? '\n\n' : '';

    if (used + separator.length + block.length > maxChars)
      continue;

    blocks.push(block);
    included.push(hit);
    used += separator.length + block.length;
  }

  return { text: blocks.join("\n\n"), included };
  // TODO: for each hit, build [SOURCE <id>] + text + [END SOURCE].
  // TODO: include separators in the size budget; skip blocks that do not fit.
  // TODO: return { text: combinedBlocks, included: passagesActuallyUsed }.
  // throw new Error('TODO 3: complete buildContext in src/rag.ts');
}

/** TODO 4 — Slides 43–47: Connect retrieve -> assemble evidence -> generation (ask Qwen) */
export async function answerQuestion(question: string) {
  const hits = await retrieve(question);
  const { text, included } = buildContext(hits);
  const answer = text ? await generate(question, text) : UNKNOWN;
  return {
    question,
    answer,
    status: answer.includes(UNKNOWN) ? `no_evidence` : `generated`,
    retrieved_sources: included.map(h => ({ id: h.id, document: h.document, heading: h.heading, distance: h.distance }))
  };
  // TODO: retrieve passages, call buildContext, call generate.
  // TODO: return answer, status and source IDs; don't claim they're verified.
  // throw new Error('TODO 4: complete answerQuestion in src/rag.ts');
}
