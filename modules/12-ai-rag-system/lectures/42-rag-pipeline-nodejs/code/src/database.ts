import { mkdir } from 'node:fs/promises';
import type { Passage } from './knowledge.ts';
import { EMBED_MODEL } from './ollama.ts';

export type StoredPassage = Passage & { vector: number[]; embedding_model: string };
export type Hit = Passage & { distance: number };
const DB_DIR = './local-data/lancedb';
const TABLE = 'buildweek';

async function connection() {
  await mkdir(DB_DIR, { recursive: true });
  const lancedb = await import('@lancedb/lancedb');
  return lancedb.connect(DB_DIR);
}

async function activeTable() {
  const db = await connection();
  try { return await db.openTable(TABLE); }
  catch { throw new Error('Index not found. Run npm run index first.'); }
}

/** For a 24-passage classroom corpus, rebuild one local table at a time. */
export async function savePassages(rows: StoredPassage[]): Promise<void> {
  if (rows.length !== 24) throw new Error('Expected 24 embedded passages');
  const dimension = rows[0]?.vector.length;
  if (!dimension || rows.some(row => row.vector.length !== dimension)) throw new Error('Bad vector dimensions');
  const db = await connection();
  await db.createTable(TABLE, rows, { mode: 'overwrite' });
}

export async function indexInfo(): Promise<{ count: number; dimensions: number; model: string }> {
  const table = await activeTable();
  const count = await table.countRows();
  const first = (await table.query().limit(1).toArray())[0];
  if (!first) throw new Error('Index has no rows');
  return { count, dimensions: (first.vector as number[]).length, model: String(first.embedding_model) };
}

export async function searchPassages(vector: number[], k = 5): Promise<Hit[]> {
  const info = await indexInfo();
  if (info.model !== EMBED_MODEL) throw new Error('Embedding model changed. Re-run npm run index.');
  if (vector.length !== info.dimensions) throw new Error('Query vector dimension mismatch');
  const table = await activeTable();
  const rows = await table.vectorSearch(vector).distanceType('l2').limit(k).toArray();
  return rows.map(row => ({
    id: String(row.id), document: String(row.document),
    heading: String(row.heading), text: String(row.text), sha256: String(row.sha256),
    distance: Number(row._distance)
  }));
}

/** Read a record directly by ID. Search ranking is not used for this check. */
export async function inspectPassage(id: string) {
  const rows = await (await activeTable()).query().limit(100).toArray();
  const row = rows.find(row => row.id === id);
  if (!row) throw new Error(`No indexed passage with ID ${id}`);
  return { id: row.id, heading: row.heading, text: row.text, sha256: row.sha256 };
}
