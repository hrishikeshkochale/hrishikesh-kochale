'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from '@/components/layout/events';

type Props = {
  pdf?: string | null;
  updatedOn?: string | null;
  linkedin?: string | null;
  github?: string | null;
  variant?: 'panel' | 'toolbar';
};

export function ResumeActions({ pdf, linkedin, github, variant = 'panel' }: Props) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    if (variant !== 'toolbar') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('print') === '1') {
      const t = window.setTimeout(() => window.print(), 600);
      return () => window.clearTimeout(t);
    }
  }, [variant]);

  useEffect(() => {
    if (variant !== 'toolbar') return;
    document.getElementById('resume')?.setAttribute('data-compact', compact ? 'true' : 'false');
  }, [compact, variant]);

  const print = () => {
    try {
      window.print();
    } catch {
      toast('Printing is not available here. Use your browser menu to print.');
    }
  };

  if (variant === 'panel') {
    return (
      <div className="flex flex-col gap-3">
        {pdf ? (
          <a href={pdf} download className="btn btn-solid justify-between">
            Download résumé (PDF)
          </a>
        ) : (
          <Link href="/work/resume?print=1" className="btn btn-solid justify-between">
            Save résumé as PDF
          </Link>
        )}
        <Link href="/work/resume" className="btn justify-between">
          Interactive résumé
        </Link>
        {linkedin ? (
          <a href={linkedin} className="btn justify-between" target="_blank" rel="me noopener">
            LinkedIn profile
          </a>
        ) : null}
        {github ? (
          <a href={github} className="btn justify-between" target="_blank" rel="me noopener">
            GitHub profile
          </a>
        ) : null}
        <Link href="/contact?topic=opportunity" className="btn justify-between">
          Discuss an opportunity
        </Link>
      </div>
    );
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-3">
      {pdf ? (
        <a href={pdf} download className="btn btn-solid">
          Download PDF
        </a>
      ) : null}
      <button type="button" className={`btn ${pdf ? '' : 'btn-solid'}`} onClick={print}>
        {pdf ? 'Print this page' : 'Print or save as PDF'}
      </button>
      <button type="button" className="btn" aria-pressed={compact} onClick={() => setCompact((c) => !c)}>
        {compact ? 'Show full detail' : 'Compact view'}
      </button>
      <button
        type="button"
        className="btn"
        onClick={() =>
          navigator.clipboard
            ?.writeText(window.location.href.split('?')[0])
            .then(() => toast('Link copied'))
            .catch(() => toast(window.location.href))
        }
      >
        Copy link
      </button>
    </div>
  );
}
