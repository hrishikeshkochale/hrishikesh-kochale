import Link from 'next/link';
import type { AiStep } from '@/lib/ai-path';

/** The AI learning path as a sequence: each step builds on the one before. */
export function AiPath({ steps }: { steps: AiStep[] }) {
  return (
    <ol className="grid gap-x-[var(--gutter)] gap-y-10 border-t border-line pt-8 md:grid-cols-2 lg:grid-cols-5" data-world="professional">
      {steps.map((s, i) => (
        <li key={s.title} className="relative">
          <Link href={s.href} className="group block">
            <p className="flex items-baseline gap-3 text-[0.8125rem]">
              <span className="mono text-blue">{String(i + 1).padStart(2, '0')}</span>
              <span className="font-medium">{s.stage}</span>
            </p>
            <p className="mt-1 text-[0.8125rem] text-muted">{s.when}</p>
            <p className="figure-num mt-6 text-[clamp(2.5rem,4vw,3.5rem)] text-blue">{s.figure.value}</p>
            <p className="mt-1 text-[0.8125rem] text-muted">{s.figure.label}</p>
            <h3 className="mt-5 text-[1.125rem] font-semibold leading-snug tracking-[-0.015em] transition-colors group-hover:text-blue">{s.title}</h3>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg/75">{s.detail}</p>
          </Link>
        </li>
      ))}
    </ol>
  );
}
