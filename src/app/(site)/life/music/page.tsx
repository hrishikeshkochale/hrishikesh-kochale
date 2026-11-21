import type { Metadata } from 'next';
import { Sleeve } from '@/components/life/Sleeve';
import { VinylPlayer } from '@/components/life/VinylPlayer';
import { EmptyState } from '@/components/ui/EmptyState';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getMusic } from '@/lib/content';
import { embedUrl } from '@/lib/embeds';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Music: The Sound Room',
  description: 'Singing, records and recordings: musical influences, curated playlists and the stories behind meaningful songs.',
  path: '/life/music',
});

export default async function MusicPage() {
  await requireSection('music');
  const music = await getMusic();
  const tracks = (music?.recordings ?? []).filter((r) => r.audio).map((r) => ({ title: r.title, src: r.audio as string, credit: r.credit, recordedOn: r.recordedOn, story: r.story, sample: r.sample }));
  const playlists = (music?.playlists ?? []).map((p) => ({ ...p, embed: embedUrl(p.platform, p.url) })).filter((p) => p.embed);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Life', path: '/life' },
          { name: 'Music', path: '/life/music' },
        ])}
      />
      <PageHeader world="person" title="The Sound Room." lede={music?.intro} />

      <section aria-labelledby="turntable" className="section" data-world="person">
        <div className="wrap">
          <h2 id="turntable" className="sr-only">
            Recordings
          </h2>
          {tracks.length ? (
            <VinylPlayer tracks={tracks} />
          ) : (
            <EmptyState title="No recordings yet">Upload an MP3 or M4A in the admin under Music, My recordings. Nothing plays until a visitor presses play.</EmptyState>
          )}
        </div>
      </section>

      {music?.records.length ? (
        <section aria-labelledby="records" className="section border-t border-line" data-world="person">
          <div className="wrap">
            <SectionHeading id="records" title="Records that shaped me" italic />
            <ul className="grid gap-x-[var(--gutter)] gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {music.records.map((r) => (
                <li key={`${r.title}-${r.artist}`}>
                  <Sleeve title={r.title} artist={r.artist} />
                  <p className="mono mt-4 text-[0.75rem] text-muted">{r.year}</p>
                  <h3 className="h3 person mt-1">
                    {r.title} <SampleBadge show={r.sample} />
                  </h3>
                  <p className="text-[0.9375rem]">{r.artist}</p>
                  {r.story ? <p className="mt-3 text-[0.9375rem] text-muted">{r.story}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {music?.influences.length ? (
        <section aria-labelledby="influences" className="section border-t border-line" data-world="person">
          <div className="wrap grid-12 gap-y-10">
            <h2 id="influences" className="h2 person col-span-12 lg:col-span-4">
              Artists and influences
            </h2>
            <ul className="col-span-12 lg:col-span-8">
              {music.influences.map((a) => (
                <li key={a.name} className="grid-12 gap-y-2 border-b border-line py-6">
                  <p className="col-span-12 font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight md:col-span-5">
                    {a.name} <SampleBadge show={a.sample} />
                  </p>
                  <Paragraphs text={a.note} className="col-span-12 text-muted md:col-span-7" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {playlists.length ? (
        <section aria-labelledby="playlists" className="section border-t border-line" data-world="person">
          <div className="wrap">
            <SectionHeading id="playlists" title="Curated playlists" italic />
            <div className="grid gap-[var(--gutter)] md:grid-cols-2">
              {playlists.map((p) => (
                <figure key={p.url}>
                  <iframe
                    src={p.embed!}
                    title={`${p.title} playlist`}
                    loading="lazy"
                    className="h-[352px] w-full border-0"
                    allow="encrypted-media; clipboard-write"
                  />
                  <figcaption className="mt-3">
                    <span className="font-serif text-[1.25rem]">{p.title}</span>
                    {p.note ? <span className="meta block">{p.note}</span> : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {music?.memories.length ? (
        <section aria-labelledby="memories" className="section border-t border-line" data-world="person">
          <div className="wrap">
            <SectionHeading id="memories" title="Performances and musical memories" italic />
            <ol className="border-t border-line">
              {music.memories.map((m) => (
                <li key={m.title} className="grid-12 gap-y-2 border-b border-line py-6">
                  <span className="mono col-span-12 text-[0.8125rem] text-muted md:col-span-2">{m.date}</span>
                  <h3 className="h3 person col-span-12 md:col-span-4">
                    {m.title} <SampleBadge show={m.sample} />
                  </h3>
                  <Paragraphs text={m.story} className="col-span-12 text-muted md:col-span-6" />
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}
    </>
  );
}
