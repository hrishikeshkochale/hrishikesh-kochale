import { NextResponse } from 'next/server';
import { contactSchema, fieldErrors, isTooFast, topicLabel } from '@/lib/contact';
import { clientIp, rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const MAX_BODY = 16_000;

async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export async function POST(request: Request) {
  const ip = clientIp(request.headers);
  const limit = await rateLimit(`contact:${ip}`, 5, 60 * 60);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: `Too many messages from this connection. Try again in ${Math.ceil(limit.resetSeconds / 60)} minutes.` },
      { status: 429, headers: { 'Retry-After': String(limit.resetSeconds) } },
    );
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ ok: false, error: 'The message is too long.' }, { status: 413 });

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: 'The request could not be read.' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    // A filled honeypot gets a quiet success so bots learn nothing.
    if (errors.website) return NextResponse.json({ ok: true, message: 'Thanks. Your message is on its way.' });
    return NextResponse.json({ ok: false, error: 'Some fields need attention.', fieldErrors: errors }, { status: 422 });
  }
  const input = parsed.data;

  if (isTooFast(input.startedAt)) {
    return NextResponse.json({ ok: false, error: 'That was very fast. Wait a moment and send it again.' }, { status: 422 });
  }

  if (!(await verifyTurnstile(input.turnstileToken, ip))) {
    return NextResponse.json({ ok: false, error: 'The spam check did not pass. Refresh the page and try again.' }, { status: 403 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL || 'Website <onboarding@resend.dev>';

  if (!apiKey || !to) {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[contact] Delivery is not configured. Message received:', { ...input, turnstileToken: undefined });
      return NextResponse.json({ ok: true, message: 'Received in development mode. Configure Resend to deliver messages by email.' });
    }
    return NextResponse.json(
      { ok: false, error: 'The contact form is not connected to email yet. Please use one of the other channels on this page.' },
      { status: 503 },
    );
  }

  const subject = `[${topicLabel(input.topic)}] ${input.name}${input.organization ? `, ${input.organization}` : ''}`;
  const text = [`Topic: ${topicLabel(input.topic)}`, `Name: ${input.name}`, `Email: ${input.email}`, input.organization ? `Organization: ${input.organization}` : '', '', input.message]
    .filter((l) => l !== null)
    .join('\n');
  const html = `<p><strong>Topic:</strong> ${escapeHtml(topicLabel(input.topic))}<br><strong>Name:</strong> ${escapeHtml(input.name)}<br><strong>Email:</strong> ${escapeHtml(input.email)}${
    input.organization ? `<br><strong>Organization:</strong> ${escapeHtml(input.organization)}` : ''
  }</p><p style="white-space:pre-wrap">${escapeHtml(input.message)}</p>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: input.email, subject, text, html }),
    });
    if (!res.ok) {
      console.error('[contact] Resend error', res.status, await res.text().catch(() => ''));
      return NextResponse.json({ ok: false, error: 'The message could not be delivered right now. Please try again in a few minutes.' }, { status: 502 });
    }
  } catch (error) {
    console.error('[contact] Delivery failed', error);
    return NextResponse.json({ ok: false, error: 'The message could not be delivered right now. Please try again in a few minutes.' }, { status: 502 });
  }

  return NextResponse.json({ ok: true, message: `Thanks, ${input.name.split(' ')[0]}. Your message is on its way, and a reply will come to ${input.email}.` });
}
