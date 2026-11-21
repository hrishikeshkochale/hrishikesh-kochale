'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { buildIndex, retrieve, type Index, type Passage } from '@/lib/ai/bm25';
import { LIMITS } from '@/lib/ai/prompt';
import { on } from '@/components/layout/events';

type Source = { title: string; url: string };
type Message = {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  sources?: Source[];
  excerpts?: { title: string; url: string; text: string }[];
  mode?: 'ai' | 'retrieval' | 'error';
  pending?: boolean;
};

type Mode = 'question' | 'job';

const PATH = /(\/(?:work|lab|life|journal|now|about|contact|life-in-data)(?:[/#][a-z0-9\-/#]*)?)/g;

function RichText({ text }: { text: string }) {
  const parts = text.split(PATH);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <Link key={i} href={part} className="link">
            {part}
          </Link>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

let localIndex: Index | null = null;
async function localRetrieve(question: string): Promise<Passage[]> {
  if (!localIndex) {
    const res = await fetch('/api/ask/index');
    if (!res.ok) throw new Error('index unavailable');
    const passages = (await res.json()) as Passage[];
    localIndex = buildIndex(passages);
  }
  return retrieve(localIndex, question, 4).filter((p) => !p.pinned || /contact|reach|email/i.test(question));
}

export function AskPanel({ name, suggestions }: { name: string; suggestions: string[] }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('question');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const firstName = name.split(' ')[0];

  useEffect(() => on('hk:ask', () => setOpen(true)), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    requestAnimationFrame(() => inputRef.current?.focus());
    const launcher = launcherRef.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      launcher?.focus();
    };
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const limit = mode === 'job' ? LIMITS.job : LIMITS.question;

  const update = (id: number, patch: Partial<Message> | ((m: Message) => Partial<Message>)) =>
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, ...(typeof patch === 'function' ? patch(m) : patch) } : m)));

  async function ask(raw: string) {
    const question = raw.trim().slice(0, limit);
    if (!question || busy) return;
    const history = messages
      .filter((m) => !m.pending && m.mode !== 'error' && m.mode !== 'retrieval')
      .slice(-LIMITS.historyMessages)
      .map((m) => ({ role: m.role, content: m.text.slice(0, LIMITS.historyChars) }));
    const userId = Date.now();
    const replyId = userId + 1;
    setMessages((list) => [
      ...list,
      { id: userId, role: 'user', text: mode === 'job' ? 'Compare this job description with his experience.' : question },
      { id: replyId, role: 'assistant', text: '', pending: true },
    ]);
    setInput('');
    setBusy(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, mode, history: mode === 'job' ? [] : history }),
      });
      if (res.status === 429) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        update(replyId, { text: data.error ?? 'Too many questions in a short time. Try again in a few minutes.', mode: 'error', pending: false });
        return;
      }
      if (!res.ok || !res.body) throw Object.assign(new Error('unavailable'), { status: res.status });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as
            | { type: 'meta'; mode: 'ai' | 'retrieval'; sources: Source[]; excerpts?: Message['excerpts']; text?: string }
            | { type: 'text'; value: string }
            | { type: 'error'; message: string }
            | { type: 'done' };
          if (event.type === 'meta') update(replyId, { mode: event.mode, sources: event.sources, excerpts: event.excerpts, text: event.text ?? '' });
          if (event.type === 'text') update(replyId, (m) => ({ text: m.text + event.value }));
          if (event.type === 'error') update(replyId, { text: event.message, mode: 'error' });
        }
      }
      update(replyId, { pending: false });
    } catch {
      // Offline or static hosting: answer from the site's own index in the browser.
      try {
        const hits = await localRetrieve(question);
        update(replyId, {
          pending: false,
          mode: 'retrieval',
          text: hits.length
            ? 'The assistant cannot write a full answer right now. These parts of the site match your question:'
            : 'The assistant is offline and nothing on the site matches that question. The Contact page is the best next step (/contact).',
          excerpts: hits.map((h) => ({ title: h.title, url: h.url, text: h.text.slice(0, 320) })),
        });
      } catch {
        update(replyId, {
          pending: false,
          mode: 'error',
          text: 'The assistant is unavailable right now. Use the Contact page to reach him directly (/contact).',
        });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        data-ask-launcher
        aria-label={`Ask about ${firstName}: AI assistant`}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`no-print fixed bottom-5 right-5 z-40 flex items-center gap-2.5 border border-line bg-bg px-4 py-2.5 text-[0.875rem] shadow-[0_12px_40px_rgb(0_0_0/0.25)] transition-[opacity,transform] hover:border-[var(--gold)] ${
          open ? 'pointer-events-none translate-y-2 opacity-0' : 'opacity-100'
        }`}
      >
        <span aria-hidden="true" className="relative inline-block h-3.5 w-3.5">
          <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gold" />
          <span className="absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-blue" />
          <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-gold" />
        </span>
        <span className="hidden sm:inline">Ask about {firstName}</span>
        <span className="sm:hidden">Ask</span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="false"
            aria-labelledby="ask-title"
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 24, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="no-print fixed inset-0 z-[72] flex flex-col border-line bg-bg sm:inset-y-3 sm:left-auto sm:right-3 sm:w-[27rem] sm:border sm:shadow-[0_30px_80px_rgb(0_0_0/0.45)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-4 pt-5">
              <div>
                <h2 id="ask-title" className="font-serif text-[1.625rem] font-light leading-tight">
                  Ask Me Anything
                </h2>
                <p className="meta mt-1.5 max-w-[30ch]">
                  An AI assistant that answers only from this website. It is not {firstName}.
                </p>
              </div>
              <button type="button" className="icon-btn -mr-2 shrink-0" onClick={() => setOpen(false)}>
                <span className="sr-only">Close assistant</span>
                <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="m4 4 12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.25" />
                </svg>
              </button>
            </div>

            <div className="flex gap-1 border-b border-line px-5 py-2.5" role="group" aria-label="What would you like to do?">
              {(
                [
                  ['question', 'Ask a question'],
                  ['job', 'Compare a job description'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => setMode(value)}
                  className="tag cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>

            <div ref={logRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-5" aria-live="polite" aria-busy={busy}>
              {messages.length === 0 ? (
                mode === 'question' ? (
                  <div>
                    <p className="meta mb-3">Try one of these</p>
                    <ul className="space-y-2">
                      {suggestions.map((s) => (
                        <li key={s}>
                          <button type="button" onClick={() => ask(s)} className="link-quiet text-left font-serif text-[1.125rem] leading-snug">
                            {s}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="meta text-[0.9375rem]">
                    Paste a job description below. The assistant compares it with what is published on this site and lists strong matches,
                    partial matches and anything not covered, with links to the evidence.
                  </p>
                )
              ) : (
                messages.map((m) =>
                  m.role === 'user' ? (
                    <p key={m.id} className="ml-8 border-l border-[var(--gold)] pl-3 text-[0.9375rem] text-muted">
                      {m.text}
                    </p>
                  ) : (
                    <div key={m.id} className="text-[0.9375rem] leading-relaxed">
                      {m.pending && !m.text ? (
                        <p className="meta">
                          <span className="pulse">Reading the site</span>
                        </p>
                      ) : (
                        <p className={`whitespace-pre-wrap ${m.mode === 'error' ? 'text-muted' : ''}`}>
                          <RichText text={m.text} />
                        </p>
                      )}
                      {m.excerpts?.length ? (
                        <ul className="mt-3 space-y-3">
                          {m.excerpts.map((x) => (
                            <li key={x.url + x.title} className="border-l border-line pl-3">
                              <Link href={x.url} className="link font-medium" onClick={() => setOpen(false)}>
                                {x.title}
                              </Link>
                              <p className="meta mt-1 line-clamp-3">{x.text}</p>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {m.sources?.length && m.mode === 'ai' && !m.pending ? (
                        <p className="meta mt-3">
                          Sources:{' '}
                          {m.sources.map((s, i) => (
                            <Fragment key={s.url + s.title}>
                              {i ? ', ' : ''}
                              <Link href={s.url} className="link" onClick={() => setOpen(false)}>
                                {s.title}
                              </Link>
                            </Fragment>
                          ))}
                        </p>
                      ) : null}
                    </div>
                  ),
                )
              )}
            </div>

            <form
              className="border-t border-line px-5 pb-5 pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
            >
              <label htmlFor="ask-input" className="sr-only">
                {mode === 'job' ? 'Job description' : 'Your question'}
              </label>
              <textarea
                id="ask-input"
                ref={inputRef}
                value={input}
                maxLength={limit}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && mode === 'question') {
                    e.preventDefault();
                    ask(input);
                  }
                }}
                rows={mode === 'job' ? 6 : 2}
                placeholder={mode === 'job' ? 'Paste the job description' : `Ask about ${firstName}'s work, projects or life`}
                className="field resize-none text-[0.9375rem]"
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="meta text-[0.75rem]">
                  {input.length > limit * 0.8 ? `${input.length} of ${limit} characters. ` : ''}Please do not share personal information.
                </p>
                <button type="submit" className="btn btn-solid shrink-0" disabled={busy || !input.trim()}>
                  {mode === 'job' ? 'Compare' : 'Ask'}
                </button>
              </div>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
