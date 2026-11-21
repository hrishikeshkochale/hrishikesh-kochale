import type { Metadata } from 'next';
import Link from 'next/link';
import { Stat } from '@/components/data/Stat';
import { CalibrationChart } from '@/components/life/CalibrationChart';
import { PredictionLedger } from '@/components/life/PredictionLedger';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getProjects, getSports } from '@/lib/content';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import { predictionStats } from '@/lib/stats';

export const metadata: Metadata = pageMetadata({
  title: 'Sports: The Competitive Spirit',
  description: 'Favorite sports and teams, match-day memories, and a prediction ledger scored for accuracy and calibration.',
  path: '/life/sports',
});

const KIND = { played: 'Played', matchday: 'Match day', watched: 'Watched' } as const;

export default async function SportsPage() {
  await requireSection('sports');
  const [sports, projects] = await Promise.all([getSports(), getProjects()]);
  const predictions = sports?.predictions ?? [];
  const stats = predictionStats(predictions);
  const analyticsProject = projects.find((p) => /mlb|baseball|sport/i.test(p.title));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Life', path: '/life' },
          { name: 'Sports', path: '/life/sports' },
        ])}
      />
      <PageHeader world="person" title="The Competitive Spirit." lede={sports?.intro} />

      {sports?.favorites.length ? (
        <section aria-labelledby="favorites" className="section" data-world="person">
          <div className="wrap">
            <SectionHeading id="favorites" title="Favorite sports, teams and athletes" italic />
            <ul className="grid gap-x-[var(--gutter)] gap-y-12 md:grid-cols-3">
              {sports.favorites.map((f) => (
                <li key={f.sport} className="border-t border-line pt-6">
                  <h3 className="h2 person">
                    {f.sport} <SampleBadge show={f.sample} />
                  </h3>
                  <dl className="mt-5 space-y-3 text-[0.9375rem]">
                    {f.teams ? (
                      <div>
                        <dt className="meta">Teams</dt>
                        <dd>{f.teams}</dd>
                      </div>
                    ) : null}
                    {f.athletes ? (
                      <div>
                        <dt className="meta">Athletes</dt>
                        <dd>{f.athletes}</dd>
                      </div>
                    ) : null}
                  </dl>
                  <Paragraphs text={f.note} className="mt-4 text-[0.9375rem] text-muted" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="ledger" className="section border-t border-line" data-world="person">
        <div className="wrap">
          <SectionHeading
            id="ledger"
            title="The prediction ledger"
            italic
            note="Opinions written down with a confidence level, then scored. Choose a prediction to read the reasoning."
          />
          <dl className="mb-14 grid gap-x-[var(--gutter)] gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Predictions made" value={stats.total.value} sample={stats.total.includesSamples} />
            <Stat label="Resolved" value={stats.resolved.value} />
            <Stat label="Accuracy" value={stats.accuracy.value === null ? 'None yet' : `${Math.round(stats.accuracy.value * 100)}%`} />
            <Stat
              label="Brier score"
              value={stats.brier.value === null ? 'None yet' : stats.brier.value.toFixed(3)}
              note="Lower is better. Always guessing 50% scores 0.250."
            />
          </dl>
          <div className="grid-12 gap-y-12">
            <div className="col-span-12 lg:col-span-8">
              {predictions.length ? <PredictionLedger predictions={predictions} /> : <p className="meta">No predictions logged yet.</p>}
            </div>
            <div className="col-span-12 lg:col-span-4 lg:pl-8">
              <h3 className="label mb-4">Calibration</h3>
              <CalibrationChart buckets={stats.buckets} />
            </div>
          </div>
        </div>
      </section>

      {sports?.experiences.length ? (
        <section aria-labelledby="moments" className="section border-t border-line" data-world="person">
          <div className="wrap">
            <SectionHeading id="moments" title="Match days and memorable moments" italic />
            <ol className="border-t border-line">
              {sports.experiences.map((e) => (
                <li key={e.title} className="grid-12 gap-y-2 border-b border-line py-6">
                  <span className="mono col-span-12 text-[0.8125rem] text-muted md:col-span-2">{e.date}</span>
                  <span className="col-span-12 text-[0.8125rem] text-muted md:col-span-2">{KIND[e.kind]}</span>
                  <div className="col-span-12 md:col-span-8">
                    <h3 className="h3 person">
                      {e.title} <SampleBadge show={e.sample} />
                    </h3>
                    {e.venue ? <p className="meta mt-1">{e.venue}</p> : null}
                    <Paragraphs text={e.story} className="mt-3 text-muted" />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {analyticsProject ? (
        <section aria-label="Sports analytics" className="border-t border-line" data-world="professional">
          <Link href={`/lab/${analyticsProject.slug}`} className="wrap group flex flex-wrap items-end justify-between gap-6 py-16">
            <div>
              <p className="meta">Where the fan meets the analyst</p>
              <p className="h1 mt-2 transition-colors group-hover:text-blue">{analyticsProject.title}</p>
            </div>
            <span className="btn">Open the project</span>
          </Link>
        </section>
      ) : null}
    </>
  );
}
