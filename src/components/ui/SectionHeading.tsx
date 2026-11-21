import type { ReactNode } from 'react';

/** A section opener: heading on the left, an optional note in the margin column. */
export function SectionHeading({
  id,
  title,
  note,
  italic = false,
  children,
}: {
  id?: string;
  title: ReactNode;
  note?: ReactNode;
  italic?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="grid-12 mb-12 gap-y-4 md:mb-16">
      <h2 id={id} className={`h2 col-span-12 md:col-span-8 ${italic ? 'person' : ''}`}>
        {title}
      </h2>
      {note ? <div className="meta col-span-12 self-end text-[0.9375rem] md:col-span-4 md:text-right">{note}</div> : null}
      {children ? <div className="col-span-12">{children}</div> : null}
    </div>
  );
}
