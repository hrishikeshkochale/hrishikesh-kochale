import type { ReactNode } from 'react';

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border border-dashed border-line-strong px-6 py-8" style={{ borderColor: 'var(--line-strong)' }}>
      <p className="h4">{title}</p>
      {children ? <div className="meta mt-2 max-w-[52ch] text-[0.9375rem]">{children}</div> : null}
    </div>
  );
}
