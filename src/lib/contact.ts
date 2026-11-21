import { z } from 'zod';

export const topics = [
  { value: 'opportunity', label: 'Professional opportunity' },
  { value: 'project', label: 'Project collaboration' },
  { value: 'startup', label: 'Startup discussion' },
  { value: 'research', label: 'Research collaboration' },
  { value: 'creative', label: 'Creative collaboration' },
  { value: 'general', label: 'General conversation' },
] as const;

export type TopicValue = (typeof topics)[number]['value'];

export const topicValues = topics.map((t) => t.value) as [TopicValue, ...TopicValue[]];

/** Maps friendly query values (?topic=collaboration) onto a topic. */
export function topicFromParam(value: string | null | undefined): TopicValue {
  const map: Record<string, TopicValue> = { collaboration: 'project', job: 'opportunity', hire: 'opportunity' };
  const v = (value ?? '').toLowerCase();
  if ((topicValues as string[]).includes(v)) return v as TopicValue;
  return map[v] ?? 'general';
}

export const MIN_FILL_MS = 2500;

export const contactSchema = z.object({
  topic: z.enum(topicValues, { message: 'Choose what you would like to talk about.' }),
  name: z.string().trim().min(2, 'Enter your name.').max(100, 'Keep your name under 100 characters.'),
  email: z.string().trim().email('Enter a valid email address.').max(200),
  organization: z.string().trim().max(150, 'Keep the organization under 150 characters.').optional().or(z.literal('')),
  message: z
    .string()
    .trim()
    .min(20, 'Add a little more detail (at least 20 characters).')
    .max(4000, 'Keep the message under 4,000 characters.'),
  // Spam traps: must stay empty, and the form must not be submitted instantly.
  website: z.string().max(0).optional().or(z.literal('')),
  startedAt: z.number().int().positive(),
  turnstileToken: z.string().max(4096).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function isTooFast(startedAt: number, now = Date.now()): boolean {
  return now - startedAt < MIN_FILL_MS;
}

export function topicLabel(value: string): string {
  return topics.find((t) => t.value === value)?.label ?? 'General conversation';
}
