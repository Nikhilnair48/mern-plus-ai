/**
 * SMALL CLASSROOM COMMANDS (package.json maps `npm run ...` here).
 * `index` is a separate, deliberate action; starting Express never indexes.
 */
import { readPassages } from './knowledge.ts';
import { indexKnowledge } from './rag.ts';
import { indexInfo, inspectPassage } from './database.ts';
import { embed, EMBED_MODEL, CHAT_MODEL } from './ollama.ts';

async function main() {
  const command = process.argv[2];
  // Validate the ACTUAL local server, required model tags, and one live
  // embedding request. A healthy Express /health alone wouldn't test these.
  if (command === 'doctor') {
    let version: string;
    try {
      const response = await fetch('http://127.0.0.1:11434/api/version');
      if (!response.ok) throw new Error('Server unavailable');
      version = (await response.json() as { version: string }).version;
    } catch { throw new Error('Ollama server is not running. Open the Ollama app.'); }
    console.log('Ollama server:', version);
    const tagResponse = await fetch('http://127.0.0.1:11434/api/tags');
    if (!tagResponse.ok) throw new Error('Could not list Ollama models');
    const tags = await tagResponse.json() as { models?: Array<{ name: string }> };
    const names = (tags.models ?? []).map(model => model.name);
    for (const required of [EMBED_MODEL, CHAT_MODEL]) {
      if (!names.includes(required)) throw new Error(`Missing model: ${required}. Run ollama pull ${required}`);
    }
    console.log('Required models found:', EMBED_MODEL, CHAT_MODEL);
    const [vector] = await embed(['BuildWeek workshop']);
    console.log('Embedding endpoint OK, dimensions:', vector.length);
  } else if (command === 'passages') {
    const passages = readPassages();
    console.log(`${passages.length} passages from six documents`);
    console.table(passages.map(p => ({ id: p.id, document: p.document, heading: p.heading })));
  } else if (command === 'embed') {
    const [vector] = await embed(['BuildWeek has a Local AI Workshop.']);
    console.log({ model: EMBED_MODEL, dimensions: vector.length, preview: vector.slice(0, 8) });
  // Re-running index after editing Markdown replaces the active LanceDB table.
  } else if (command === 'index') {
    const count = await indexKnowledge();
    console.log(`Indexed ${count} passages`, await indexInfo());
  // Inspect a persisted record by ID, not by vector rank.
  } else if (command === 'inspect') {
    const id = process.argv[3] ?? 'BW-02-saturday-morning-13-march';
    console.log(await inspectPassage(id));
  } else {
    console.log('Commands: npm run doctor | passages | embed | index | inspect [-- ID] | serve');
    process.exitCode = 1;
  }
}
main().catch(error => { console.error('ERROR:', (error as Error).message); process.exitCode = 1; });
