import type { ReactNode } from 'react';

/** A single derived figure: a large number with its label, and a note on where it comes from. */
export function Stat({ label, value, unit, note, sample }: { label: string; value: ReactNode; unit?: string; note?: ReactNode; sample?: boolean }) {
  return (
    <div className="border-t border-line pt-4">
      <dt className="meta">{label}</dt>
      <dd className="mt-3">
        <span className="figure-num text-[clamp(2.5rem,4.6vw,4rem)]">{value}</span>
        {unit ? <span className="ml-2 text-[0.9375rem] text-muted">{unit}</span> : null}
        {note || sample ? (
          <span className="meta mt-2 block">
            {note}
            {sample ? <span className="text-gold">{note ? ' ' : ''}Includes sample entries.</span> : null}
          </span>
        ) : null}
      </dd>
    </div>
  );
}
