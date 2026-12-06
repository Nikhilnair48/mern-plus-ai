import { useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import { isAskResponse } from './types';
import type { AskResponse } from './types';
import { Answer, EmptyState, PendingTurn, FailureTurn, SourceCard, Transcript, getErrorMessage } from './ui';

type RequestState =
  | { status: 'idle' }
  | { status: 'loading'; question: string }
  | { status: 'error'; question: string; message: string };

type Turn = { id: string; response: AskResponse };

export default function App() {
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<Turn[]>([]);
  const [request, setRequest] = useState<RequestState>({ status: 'idle' });
  const isLoading = request.status === 'loading';
  const canSubmit = question.trim().length > 0 && !isLoading;

  // Each request sends one question. History is for display, not model memory.
  async function ask(rawQuestion: string) {
    const submitted = rawQuestion.trim();
    if (!submitted || isLoading) return;
    setRequest({ status: 'loading', question: submitted });

    try {
      const response = await axios.post<AskResponse>('/api/v1/ask', { question: submitted }, { timeout: 380_000 });
      // Check the actual payload and its association with this submission.
      if (!isAskResponse(response.data) || response.data.question !== submitted) {
        throw new Error('The API returned an empty or unexpected response.');
      }
      const turn = { id: crypto.randomUUID(), response: response.data };
      setHistory(previous => [...previous, turn]);
      setRequest({ status: 'idle' });
    } catch (error) {
      setRequest({ status: 'error', question: submitted, message: getErrorMessage(error) });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    void ask(question);
    setQuestion('');
  }

  function clearHistory() {
    if (isLoading) return;
    setHistory([]);
    setQuestion('');
    setRequest({ status: 'idle' });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark" aria-hidden="true">B</span><div><strong>BuildWeek</strong><span>2027 · Event assistant</span></div></div>
        <button className="secondary" type="button" disabled={isLoading} onClick={clearHistory}>New session</button>
      </header>
      <main className="workspace">
        <Transcript scrollKey={`${history.length}-${request.status}`}>
          {history.length === 0 && request.status === 'idle' && <EmptyState onChoose={setQuestion} />}
          {history.map(({ id, response }) => (
            <Answer key={id} response={response}>
              {response.retrieved_sources.map(source => <SourceCard key={source.id} source={source} />)}
            </Answer>
          ))}
          {request.status === 'loading' && <PendingTurn question={request.question} />}
          {request.status === 'error' && <FailureTurn question={request.question} message={request.message} onRetry={() => void ask(request.question)} />}
        </Transcript>
        <div className="composer-area">
          <form className="composer" onSubmit={handleSubmit}>
            <label htmlFor="question">Ask about BuildWeek</label>
            <textarea id="question" rows={2} value={question} onChange={event => setQuestion(event.currentTarget.value)} disabled={isLoading} placeholder="Ask a standalone question about the event…" />
            <div className="composer-footer"><span>Each question is answered independently.</span><button className="send" type="submit" disabled={!canSubmit}>{isLoading ? 'Processing…' : 'Ask ↑'}</button></div>
          </form>
          <p className="disclaimer">AI-generated answers may be incorrect. Check the passages before relying on them.</p>
        </div>
      </main>
    </div>
  );
}
