'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { topicFromParam, topics, type TopicValue } from '@/lib/contact';

type Status = { state: 'idle' } | { state: 'sending' } | { state: 'sent'; message: string } | { state: 'error'; message: string };

declare global {
  interface Window {
    turnstile?: { reset: (id?: string) => void };
  }
}

/** The contact form: pathway first, then the message. Validates in the browser and again on the server. */
export function ContactForm({ turnstileSiteKey, email }: { turnstileSiteKey?: string; email?: string | null }) {
  const [topic, setTopic] = useState<TopicValue>('general');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Records when the visitor started, so instant bot submissions can be refused.
    startedAt.current = Date.now();
    const t = new URLSearchParams(window.location.search).get('topic');
    // Pre-selects the pathway from links such as /contact?topic=collaboration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (t) setTopic(topicFromParam(t));
  }, []);

  useEffect(() => {
    if (status.state === 'sent' || status.state === 'error') statusRef.current?.focus();
  }, [status]);

  const validate = (data: FormData) => {
    const next: Record<string, string> = {};
    const name = String(data.get('name') ?? '').trim();
    const mail = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (name.length < 2) next.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) next.email = 'Enter a valid email address.';
    if (message.length < 20) next.message = 'Add a little more detail (at least 20 characters).';
    if (message.length > 4000) next.message = 'Keep the message under 4,000 characters.';
    return next;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const clientErrors = validate(data);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) {
      const first = Object.keys(clientErrors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus({ state: 'sending' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          name: data.get('name'),
          email: data.get('email'),
          organization: data.get('organization') ?? '',
          message: data.get('message'),
          website: data.get('website') ?? '',
          startedAt: startedAt.current,
          turnstileToken: data.get('cf-turnstile-response') ?? undefined,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string; fieldErrors?: Record<string, string> };
      if (res.ok && body.ok) {
        setStatus({ state: 'sent', message: body.message ?? 'Message sent.' });
        form.reset();
        startedAt.current = Date.now();
      } else {
        if (body.fieldErrors) setErrors(body.fieldErrors);
        setStatus({ state: 'error', message: body.error ?? 'The message could not be sent. Check the fields and try again.' });
        window.turnstile?.reset();
      }
    } catch {
      setStatus({
        state: 'error',
        message: email
          ? `The message could not be sent because the connection failed. Try again, or email ${email} directly.`
          : 'The message could not be sent because the connection failed. Check your connection and try again.',
      });
    }
  };

  if (status.state === 'sent') {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="border border-line p-8 outline-none">
        <p className="h2 person">Message sent.</p>
        <p className="mt-4 max-w-[48ch] text-muted">{status.message}</p>
        <button type="button" className="btn mt-8" onClick={() => setStatus({ state: 'idle' })}>
          Write another message
        </button>
      </div>
    );
  }

  const field = (name: string) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-8">
      <fieldset>
        <legend className="label mb-4">What would you like to talk about?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {topics.map((t) => (
            <label
              key={t.value}
              className={`flex cursor-pointer items-center gap-3 border px-4 py-3 transition-colors ${topic === t.value ? 'border-[var(--gold)] text-fg' : 'border-line text-muted hover:text-fg'}`}
              style={{ borderRadius: 2 }}
            >
              <input type="radio" name="topic" value={t.value} checked={topic === t.value} onChange={() => setTopic(t.value)} className="accent-[var(--gold)]" />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label mb-2 block">
            Your name
          </label>
          <input id="name" name="name" autoComplete="name" required maxLength={100} className="field" {...field('name')} />
          {errors.name ? (
            <p id="name-error" className="mt-2 text-[0.875rem] text-[#e0735f]">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="email" className="label mb-2 block">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} className="field" {...field('email')} />
          {errors.email ? (
            <p id="email-error" className="mt-2 text-[0.875rem] text-[#e0735f]">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="organization" className="label mb-2 block">
          Organization <span className="font-normal">(optional)</span>
        </label>
        <input id="organization" name="organization" autoComplete="organization" maxLength={150} className="field" {...field('organization')} />
      </div>

      <div>
        <label htmlFor="message" className="label mb-2 block">
          Message
        </label>
        <textarea id="message" name="message" required rows={7} maxLength={4000} className="field resize-y" {...field('message')} />
        {errors.message ? (
          <p id="message-error" className="mt-2 text-[0.875rem] text-[#e0735f]">
            {errors.message}
          </p>
        ) : null}
      </div>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {turnstileSiteKey ? (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-theme="auto" />
        </>
      ) : null}

      <div className="flex flex-wrap items-center gap-6">
        <button type="submit" className="btn btn-solid" disabled={status.state === 'sending'}>
          {status.state === 'sending' ? 'Sending' : 'Send message'}
        </button>
        <p className="meta max-w-[40ch]">Your details are used only to reply to you.</p>
      </div>

      {status.state === 'error' ? (
        <div ref={statusRef} tabIndex={-1} role="alert" className="border-l-2 border-[#e0735f] py-1 pl-4 outline-none">
          {status.message}
        </div>
      ) : null}
    </form>
  );
}
