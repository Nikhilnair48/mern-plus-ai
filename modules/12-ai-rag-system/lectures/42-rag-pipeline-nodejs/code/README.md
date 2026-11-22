# Learner starter — BuildWeek RAG backend

This is your **starting point**. The Express API, six documents, Ollama requests and LanceDB helpers are already provided. **You only complete four TODO functions in `src/rag.ts`.**

## Before class

Install Node.js 22.16+ and Ollama (a current version, not 0.1.20). Start Ollama, then:

```bash
ollama pull all-minilm:22m
ollama pull qwen2.5:1.5b
npm install
npm run doctor
npm run passages
npm run test:offline
```

If the doctor reports `/api/embed` 404, update and restart Ollama.

## During class: four steps in one file

Open **`src/rag.ts`**. Follow the steps in order. Your teacher will tell you when to run each check.

| Step | Function to complete | Result to observe |
|---|---|---|
| 1 | `indexKnowledge()` | `npm run index` → 24 searchable records |
| 2 | `retrieve()` | POST `/api/v1/retrieve` returns real passages, IDs and L2 distances |
| 3 | `buildContext()` | Retrieved passages have source labels and a size bound |
| 4 | `answerQuestion()` | POST `/api/v1/ask` responds with answer and source metadata |

Other files exist to help you **read what the project is doing**, not to be written from scratch.

## Run your server

After completing Step 1:

```bash
npm run index
npm run inspect -- BW-02-saturday-morning-13-march
npm run serve
```

In a second terminal (while `npm run serve` is still running):

```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/v1/index-status
```

After completing Step 2:

```bash
curl -s http://localhost:3000/api/v1/retrieve \
  -H 'Content-Type: application/json' \
  -d '{"question":"What time is the Local AI Workshop and which room is it in?"}'
```

After completing Steps 3 and 4:

```bash
curl -s http://localhost:3000/api/v1/ask \
  -H 'Content-Type: application/json' \
  -d '{"question":"What time is the Local AI Workshop and which room is it in?"}'
```

Expected facts: **Saturday 13 March 2027, 10:00–11:30 AM, Cedar Lab A (ground floor)**. Compare each claim with the source passage text rather than trusting the generated answer.

## Reindex a changed document

After the completed project is running, change the Saturday Local AI Workshop time in `knowledge/02-schedule.md` from **10:00 AM to 11:30 AM** to **10:15 AM to 11:45 AM**, then run:

```bash
npm run index
npm run inspect -- BW-02-saturday-morning-13-march
```

The source ID should stay the same; its text and hash should change. Restore the original time and re-run `npm run index` after the demonstration.

**Important:** LanceDB's L2 distance is not a confidence percentage; lower means closer. For a question not answered by these documents, the model can still make an unsupported claim. Check the evidence.
