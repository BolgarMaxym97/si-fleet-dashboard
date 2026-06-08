import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import type { AssistantState } from '../api/useAssistant';

interface Props extends AssistantState {
  open: boolean;
  onToggle: () => void;
}

/**
 * Floating chat bubble (bottom-right) + slide-in panel. Streams the assistant's
 * answer token-by-token into the transcript, auto-scrolling as tokens arrive.
 * Transcript lives in App via useAssistant, so closing the bubble keeps history.
 */
export function AssistantChat({
  open,
  onToggle,
  messages,
  isStreaming,
  error,
  send,
}: Props) {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
    }
  }, [messages, open]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (draft.trim() === '' || isStreaming) {
      return;
    }
    send(draft);
    setDraft('');
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends; Shift+Enter inserts a newline.
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  }

  return (
    <>
      {open && (
        <section className="assistant-panel" aria-label="Fleet assistant">
          <header className="assistant-panel__header">
            <span>Fleet AI Assistant</span>
            <button
              type="button"
              className="assistant-panel__close"
              onClick={onToggle}
              aria-label="Close assistant"
            >
              ×
            </button>
          </header>

          <div className="assistant-messages" ref={scrollRef}>
            {messages.length === 0 && (
              <p className="assistant-empty">
                Ask anything about the fleet — positions, speeds, status.
              </p>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`assistant-msg assistant-msg--${m.role}`}>
                {m.text ? (
                  m.text
                ) : isStreaming ? (
                  <span className="assistant-typing" aria-label="Assistant is typing">
                    <span />
                    <span />
                    <span />
                  </span>
                ) : (
                  ''
                )}
              </div>
            ))}
          </div>

          {error && <div className="assistant-error">{error}</div>}

          <form className="assistant-input-row" onSubmit={onSubmit}>
            <textarea
              className="assistant-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask the fleet assistant…  (Enter to send, Shift+Enter for newline)"
              maxLength={1000}
              rows={3}
              disabled={isStreaming}
              autoFocus
            />
            <button
              type="submit"
              className="assistant-send"
              disabled={isStreaming || draft.trim() === ''}
            >
              {isStreaming ? '…' : 'Send'}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="assistant-bubble"
        onClick={onToggle}
        aria-label={open ? 'Close assistant' : 'Open assistant'}
      >
        {open ? '×' : '💬'}
      </button>
    </>
  );
}
