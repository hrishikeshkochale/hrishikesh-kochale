'use client';

import { useState } from 'react';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { formatPartialDate } from '@/lib/dates';

export type Prediction = {
  question: string;
  sport: string;
  madeOn?: string | null;
  confidence: number | null;
  outcome: string;
  reasoning?: string | null;
  sample?: boolean;
};

const OUTCOME = { pending: 'Pending', correct: 'Called it', incorrect: 'Missed' } as const;

export function PredictionLedger({ predictions }: { predictions: Prediction[] }) {
  const sports = [...new Set(predictions.map((p) => p.sport).filter(Boolean))];
  const [sport, setSport] = useState('all');
  const [open, setOpen] = useState<number | null>(null);
  const shown = predictions.filter((p) => sport === 'all' || p.sport === sport);

  return (
    <div>
      {sports.length > 1 ? (
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by sport">
          <button type="button" className="tag cursor-pointer" aria-pressed={sport === 'all'} onClick={() => setSport('all')}>
            All sports
          </button>
          {sports.map((s) => (
            <button key={s} type="button" className="tag cursor-pointer" aria-pressed={sport === s} onClick={() => setSport(s)}>
              {s}
            </button>
          ))}
        </div>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-left text-[0.9375rem]">
          <caption className="sr-only">Prediction ledger</caption>
          <thead>
            <tr className="border-b border-line text-muted">
              <th scope="col" className="py-3 pr-4 font-normal">Prediction</th>
              <th scope="col" className="py-3 pr-4 font-normal">Sport</th>
              <th scope="col" className="py-3 pr-4 font-normal">Made</th>
              <th scope="col" className="py-3 pr-4 text-right font-normal">Confidence</th>
              <th scope="col" className="py-3 text-right font-normal">Outcome</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p, i) => (
              <tr key={`${p.question}-${i}`} className="border-b border-line align-top">
                <td className="py-4 pr-4">
                  <button type="button" className="text-left hover:text-gold" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                    {p.question}
                  </button>{' '}
                  <SampleBadge show={p.sample} />
                  {open === i && p.reasoning ? <p className="meta mt-2 max-w-[56ch]">{p.reasoning}</p> : null}
                </td>
                <td className="py-4 pr-4 text-muted">{p.sport}</td>
                <td className="mono py-4 pr-4 text-[0.8125rem] text-muted">{formatPartialDate(p.madeOn)}</td>
                <td className="py-4 pr-4 text-right">
                  <span className="inline-flex items-center gap-3">
                    <span aria-hidden="true" className="relative block h-1 w-16 bg-[var(--line)]">
                      <span className="absolute inset-y-0 left-0 bg-gold" style={{ width: `${(((p.confidence ?? 50) - 50) / 49) * 100}%` }} />
                    </span>
                    <span className="mono">{p.confidence ?? 50}%</span>
                  </span>
                </td>
                <td className={`py-4 text-right ${p.outcome === 'correct' ? 'text-gold' : p.outcome === 'incorrect' ? 'text-muted line-through decoration-1' : 'text-muted'}`}>
                  {OUTCOME[p.outcome as keyof typeof OUTCOME] ?? p.outcome}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
