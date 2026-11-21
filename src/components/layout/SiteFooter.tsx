import Link from 'next/link';
import { formatPartialDate } from '@/lib/dates';
import { lifeNav, primaryNav } from '@/lib/nav';

type Props = {
  name: string;
  email?: string | null;
  linkedin?: string | null;
  github?: string | null;
  socials?: readonly { label: string; url: string | null }[];
  nowUpdated?: string | null;
};

export function SiteFooter({ name, email, linkedin, github, socials = [], nowUpdated }: Props) {
  const elsewhere = [
    linkedin ? { label: 'LinkedIn', url: linkedin } : null,
    github ? { label: 'GitHub', url: github } : null,
    ...socials.filter((s) => s.url).map((s) => ({ label: s.label, url: s.url as string })),
  ].filter(Boolean) as { label: string; url: string }[];

  return (
    <footer data-site-footer className="border-t border-line">
      <div className="wrap pb-10 pt-[clamp(4rem,9vw,8rem)]">
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-6">
            <p className="h2 max-w-[14ch]">
              Good things begin with a <span className="person">conversation.</span>
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="btn btn-solid">
                Start a conversation
              </Link>
              {email ? (
                <a href={`mailto:${email}`} className="btn">
                  {email}
                </a>
              ) : null}
            </div>
          </div>

          <nav aria-label="Footer" className="col-span-6 sm:col-span-4 lg:col-span-2">
            <p className="label mb-4">Explore</p>
            <ul className="space-y-2 text-[0.9375rem]">
              {primaryNav
                .filter((i) => i.href !== '/' && i.href !== '/life')
                .map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="link-quiet">
                      {item.label}
                    </Link>
                  </li>
                ))}
              <li>
                <Link href="/life-in-data" className="link-quiet">
                  A Life in Data
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Life" className="col-span-6 sm:col-span-4 lg:col-span-2">
            <p className="label mb-4">Life</p>
            <ul className="space-y-2 text-[0.9375rem]">
              {lifeNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-quiet">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-12 sm:col-span-4 lg:col-span-2">
            <p className="label mb-4">Elsewhere</p>
            <ul className="space-y-2 text-[0.9375rem]">
              {elsewhere.map((item) => (
                <li key={item.url}>
                  <a href={item.url} className="link-quiet" rel="me noopener" target="_blank">
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/contact" className="link-quiet">
                  Contact form
                </Link>
              </li>
              <li>
                <Link href="/work/resume" className="link-quiet">
                  Résumé
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-3 border-t border-line pt-6 text-[0.8125rem] text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {name}.
            {nowUpdated ? (
              <>
                {' '}
                Now page updated{' '}
                <Link href="/now" className="link-quiet">
                  {formatPartialDate(nowUpdated, 'long')}
                </Link>
                .
              </>
            ) : null}
          </p>
          <p>
            Set in Newsreader, Archivo and IBM Plex Mono. Press <kbd className="mono">/</kbd> to search.
          </p>
        </div>
      </div>
    </footer>
  );
}
