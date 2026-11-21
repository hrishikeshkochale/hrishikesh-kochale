import { paragraphs } from '@/lib/text';

export function Paragraphs({ text, className = '' }: { text?: string | null; className?: string }) {
  const parts = paragraphs(text);
  if (!parts.length) return null;
  return (
    <div className={className}>
      {parts.map((p, i) => (
        <p key={i} className={i ? 'mt-[1em]' : undefined}>
          {p}
        </p>
      ))}
    </div>
  );
}
