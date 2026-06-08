const BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8081/api';

/**
 * POST /api/assistant/ask — streams a natural-language fleet answer as Server-Sent
 * Events. Yields each text chunk as it arrives.
 *
 * Uses fetch + a ReadableStream reader rather than the native EventSource: the
 * endpoint is POST with a JSON body, which EventSource cannot do. The SSE wire
 * format is parsed by hand (events separated by a blank line, `data:` lines
 * concatenated, an `event: done` / `[DONE]` payload terminating the stream).
 */
export async function* streamAssistant(
  question: string,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const res = await fetch(`${BASE}/assistant/ask?XDEBUG_TRIGGER=1`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({ question }),
    signal,
  });

  if (!res.ok) {
    throw new Error(`POST /assistant/ask failed: ${res.status}`);
  }
  if (!res.body) {
    throw new Error('POST /assistant/ask returned no body');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      break;
    }
    buffer += decoder.decode(value, { stream: true });

    // SSE events are delimited by a blank line.
    let boundary = buffer.indexOf('\n\n');
    while (boundary !== -1) {
      const rawEvent = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);

      const chunk = parseEvent(rawEvent);
      if (chunk === DONE) {
        return;
      }
      if (chunk !== null) {
        yield chunk;
      }

      boundary = buffer.indexOf('\n\n');
    }
  }
}

const DONE = Symbol('done');

/**
 * Parse one SSE event block. Returns the data payload, `DONE` when the stream
 * should terminate, or `null` for events with no usable data.
 */
function parseEvent(rawEvent: string): string | typeof DONE | null {
  let isDone = false;
  const dataLines: string[] = [];

  for (const line of rawEvent.split('\n')) {
    if (line.startsWith('event:')) {
      if (line.slice(6).trim() === 'done') {
        isDone = true;
      }
    } else if (line.startsWith('data:')) {
      // Spec: a single leading space after the colon is stripped.
      dataLines.push(line.slice(line.startsWith('data: ') ? 6 : 5));
    }
  }

  const data = dataLines.join('\n');
  if (isDone || data === '[DONE]') {
    return DONE;
  }
  return dataLines.length > 0 ? data : null;
}
