import type { ReactNode } from 'react';

type Props = {
  title: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
  world?: 'professional' | 'person' | 'both';
  children?: ReactNode;
  art?: ReactNode;
};

/** Opening spread used by every page: title, standfirst and marginalia. */
export function PageHeader({ title, lede, aside, world = 'both', children, art }: Props) {
  return (
    <header
      data-world={world === 'both' ? undefined : world}
      className="relative overflow-hidden border-b border-line pt-[calc(var(--header-h)+clamp(3rem,8vw,7rem))] pb-[clamp(3rem,6vw,5.5rem)]"
    >
      {art ? <div className="pointer-events-none absolute inset-0 -z-0">{art}</div> : null}
      <div className="wrap relative grid-12 gap-y-10">
        <div className="col-span-12 lg:col-span-9">
          <h1 className={`h1 ${world === 'person' ? 'person' : ''}`}>{title}</h1>
          {lede ? <div className="lede mt-8 text-fg/90">{lede}</div> : null}
          {children}
        </div>
        {aside ? (
          <aside className="col-span-12 self-end lg:col-span-3 lg:pl-6 lg:border-l lg:border-line">{aside}</aside>
        ) : null}
      </div>
    </header>
  );
}
