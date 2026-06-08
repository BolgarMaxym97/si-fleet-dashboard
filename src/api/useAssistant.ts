import { useCallback, useEffect, useRef, useState } from 'react';
import { streamAssistant } from './assistant';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface AssistantState {
  messages: ChatMessage[];
  isStreaming: boolean;
  error: string | null;
  send: (question: string) => void;
}

let idSeq = 0;
const nextId = (): string => `msg-${++idSeq}`;

/**
 * Holds the chat transcript and drives the streaming `/assistant/ask` call.
 * Lifted into App so the conversation survives closing/reopening the panel
 * (cleared on page reload). The backend is stateless per request — no history
 * is sent; each call is one independent question.
 */
export function useAssistant(): AssistantState {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    (question: string) => {
      const trimmed = question.trim();
      if (trimmed === '' || isStreaming) {
        return;
      }

      setError(null);
      const assistantId = nextId();
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: 'user', text: trimmed },
        { id: assistantId, role: 'assistant', text: '' },
      ]);

      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);

      void (async () => {
        try {
          for await (const chunk of streamAssistant(trimmed, controller.signal)) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, text: m.text + chunk } : m,
              ),
            );
          }
        } catch (e) {
          if (controller.signal.aborted) {
            return;
          }
          setError(e instanceof Error ? e.message : 'Assistant request failed');
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId && m.text === ''
                ? { ...m, text: '⚠️ Could not get an answer. Please try again.' }
                : m,
            ),
          );
        } finally {
          if (!controller.signal.aborted) {
            setIsStreaming(false);
          }
        }
      })();
    },
    [isStreaming],
  );

  return { messages, isStreaming, error, send };
}
