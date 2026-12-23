export type Language = 'javascript' | 'python';
export type Snippet = { language: Language; code: string };
export type Entry = Snippet & { explanation: string };

export async function explain(snippet: Snippet): Promise<Entry> {
  const response = await fetch('/explain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(snippet),
    signal: AbortSignal.timeout(30000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(' ')
      : data?.message;
    throw new Error(
      typeof message === 'string'
        ? message
        : 'Cannot reach the explanation service.',
    );
  }
  if (
    data?.language !== snippet.language ||
    typeof data.explanation !== 'string' ||
    !data.explanation.trim()
  ) {
    throw new Error(
      'The server returned an invalid explanation. Please try again.',
    );
  }
  return { ...snippet, explanation: data.explanation };
}
