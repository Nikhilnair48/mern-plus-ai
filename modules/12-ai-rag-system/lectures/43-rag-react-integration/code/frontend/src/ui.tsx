import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import type { AskResponse, RetrievedSource } from './types';
import { splitSourceText } from './sourceText';

const suggestions = [
  'What time is the Local AI Workshop and which room is it in?',
  'How much does a Full Pass cost?',
  'What should I bring to the Local AI Workshop?',
];

// Provided UI behavior: keep the latest turn visible; this effect does not make API requests.
export function Transcript({ children, scrollKey }: { children: ReactNode; scrollKey: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [scrollKey]);
  return <section ref={ref} className="transcript" aria-label="Questions and answers" aria-live="polite" aria-relevant="additions text">{children}</section>;
}

export function EmptyState({ onChoose }: { onChoose: (value: string) => void }) {
  return <div className="empty-state">
    <span className="hero-mark" aria-hidden="true">B</span>
    <p className="eyebrow">BuildWeek 2027 · Cedar Tech Campus</p>
    <h1>What would you like to know?</h1>
    <p className="intro">Explore the event schedule, workshops, registration, venue and policies using the BuildWeek knowledge base.</p>
    <div className="suggestions" aria-label="Example questions">
      {suggestions.map(question => <button key={question} type="button" onClick={() => onChoose(question)}>{question}<span aria-hidden="true">↗</span></button>)}
    </div>
  </div>;
}

function UserQuestion({ question }: { question: string }) {
  return <div className="user-turn"><p className="user-bubble"><span className="sr-only">You asked: </span>{question}</p></div>;
}

// React renders every segment as text; only the paired emphasis markers are styled.
function renderSourceText(text: string): ReactNode {
  return splitSourceText(text).map((part, index) =>
    part.bold ? <strong key={index}>{part.text}</strong> : part.text
  );
}

export function SourceCard({ source }: { source: RetrievedSource }) {
  return <details className="source-card">
    <summary><span className="source-icon" aria-hidden="true">≡</span><span><strong>{source.heading}</strong><small>{source.document}</small></span></summary>
    <p className="source-text">{renderSourceText(source.text)}</p>
  </details>;
}

export function Answer({ response, children }: { response: AskResponse; children: ReactNode }) {
  return <article className="turn">
    <UserQuestion question={response.question} />
    <div className="assistant-turn"><span className="avatar" aria-hidden="true">B</span><div className="answer-body">
      <p className="answer-label">{response.warning.startsWith('REHEARSAL FIXTURE') ? 'Rehearsal example (not AI-generated)' : response.status === 'no_evidence' ? 'Insufficient information reported' : 'AI-generated answer'}</p>
      <p className="answer-text">{renderSourceText(response.answer)}</p>
      {children !== null && <details className="sources" aria-label="Retrieved context">
        <summary className="sources-summary">Retrieved context <span>{response.retrieved_sources.length}</span></summary>
        <p className="source-note">Passages supplied to generation, not verified citations for individual claims.</p>
        {response.retrieved_sources.length ? children : <p className="source-note">No passages were included in the response.</p>}
      </details>}
      <p className="warning">{response.warning}</p>
    </div></div>
  </article>;
}

export function PendingTurn({ question }: { question: string }) {
  return <article className="turn"><UserQuestion question={question} /><div className="assistant-turn"><span className="avatar" aria-hidden="true">B</span><div className="answer-body" role="status"><p className="answer-label"><span className="pulse" aria-hidden="true"/> Processing question…</p><p className="source-note">Retrieval and local model generation may take some time.</p></div></div></article>;
}

export function FailureTurn({ question, message, onRetry }: { question: string; message: string; onRetry: () => void }) {
  return <article className="turn"><UserQuestion question={question}/><div className="assistant-turn"><span className="avatar" aria-hidden="true">B</span><div className="answer-body"><div className="failure" role="alert"><strong>Unable to complete the request</strong><p>{message}</p></div><button className="secondary retry" type="button" onClick={onRetry}>Try again</button></div></div></article>;
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return 'The request took too long. Check the backend and model, then try again.';
    const detail = error.response?.data;
    if (detail && typeof detail.error === 'string') return detail.error;
    if (error.response) return `The API returned HTTP ${error.response.status}. Check the backend and try again.`;
    return 'Could not reach the API. Check that Express is running, then try again.';
  }
  return error instanceof Error ? error.message : 'Something went wrong. Try again.';
}
