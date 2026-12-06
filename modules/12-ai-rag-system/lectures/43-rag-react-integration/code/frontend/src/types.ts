export type RetrievedSource = {
  id: string;
  document: string;
  heading: string;
  text: string;
  distance: number;
};

export type AskResponse = {
  question: string;
  answer: string;
  status: 'generated' | 'no_evidence';
  retrieved_sources: RetrievedSource[];
  warning: string;
};

// Runtime boundary: Axios's generic type alone cannot check incoming JSON.
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSource(value: unknown): value is RetrievedSource {
  return isRecord(value) &&
    typeof value.id === 'string' && value.id.trim() !== '' &&
    typeof value.document === 'string' && typeof value.heading === 'string' &&
    typeof value.text === 'string' && value.text.trim() !== '' &&
    typeof value.distance === 'number' && Number.isFinite(value.distance);
}

export function isAskResponse(value: unknown): value is AskResponse {
  return isRecord(value) &&
    typeof value.question === 'string' && value.question.trim() !== '' &&
    typeof value.answer === 'string' && value.answer.trim() !== '' &&
    (value.status === 'generated' || value.status === 'no_evidence') &&
    typeof value.warning === 'string' && value.warning.trim() !== '' &&
    Array.isArray(value.retrieved_sources) && value.retrieved_sources.every(isSource) &&
    new Set(value.retrieved_sources.map(source => source.id)).size === value.retrieved_sources.length;
}
