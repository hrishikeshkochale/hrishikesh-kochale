/**
 * How a project works, drawn as a flow of steps. "inline" is a compact strip
 * for lists; "diagram" is the full version used at the top of a case study.
 */
export function Pipeline({ steps, variant = 'inline', label }: { steps: readonly string[]; variant?: 'inline' | 'diagram'; label?: string }) {
  if (!steps.length) return null;

  if (variant === 'inline') {
    return (
      <ol aria-label={label ?? 'How it works'} className="flex flex-wrap items-center gap-y-2">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center">
            {i > 0 ? <span aria-hidden="true" className="mx-1.5 block h-px w-4 bg-[var(--line-strong)]" /> : null}
            <span className="rounded-[3px] bg-raised px-2 py-1 text-[0.75rem] leading-tight text-fg/80">{s}</span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol aria-label={label ?? 'How it works'} className="grid gap-3 sm:grid-cols-2 lg:flex lg:gap-0">
      {steps.map((s, i) => (
        <li key={s} className="relative flex lg:flex-1">
          <div className="flex w-full flex-col justify-between gap-6 rounded-[4px] border border-line bg-raised p-4 lg:min-h-[8.5rem]">
            <span className="mono text-[0.75rem] text-blue">{String(i + 1).padStart(2, '0')}</span>
            <span className="text-[0.9375rem] font-medium leading-snug">{s}</span>
          </div>
          {i < steps.length - 1 ? (
            <span aria-hidden="true" className="hidden w-4 shrink-0 items-center lg:flex">
              <span className="block h-px w-full bg-blue" />
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
