import express from 'express';
import { indexInfo } from './database.ts';
import { embed, EMBED_MODEL } from './ollama.ts';
import { answerQuestion, retrieve } from './rag.ts';

const app = express();
app.use(express.json({ limit: '12kb' }));
app.get('/health', (_req, res) => res.json({ ok: true, app: 'BuildWeek RAG' }));
app.get('/api/v1/index-status', async (_req, res) => {
  try { res.json({ indexed: true, ...await indexInfo() }); }
  catch { res.json({ indexed: false }); }
});

app.post('/api/v1/embeddings', async (req, res) => {
  try {
    const text = req.body?.text;
    if (typeof text !== 'string' || !text.trim()) return void res.status(400).json({ error: 'Provide text' });
    const [vector] = await embed([text]);
    res.json({ model: EMBED_MODEL, dimensions: vector.length, preview: vector.slice(0, 8) });
  } catch (error) { res.status(502).json({ error: (error as Error).message }); }
});

app.post('/api/v1/retrieve', async (req, res) => {
  try {
    const question = req.body?.question;
    if (typeof question !== 'string' || !question.trim()) return void res.status(400).json({ error: 'Provide question' });
    const hits = await retrieve(question);
    const info = await indexInfo();
    res.json({ question, embedding_dimensions: info.dimensions, hits });
  } catch (error) { res.status(502).json({ error: (error as Error).message }); }
});

app.post('/api/v1/ask', async (req, res) => {
  try {
    const question = req.body?.question;
    if (typeof question !== 'string' || !question.trim()) return void res.status(400).json({ error: 'Provide question' });
    res.json(await answerQuestion(question));
  } catch (error) { res.status(502).json({ error: (error as Error).message }); }
});

app.listen(3000, () => console.log('BuildWeek API: http://localhost:3000'));
