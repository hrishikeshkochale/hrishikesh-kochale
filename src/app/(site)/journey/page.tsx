import type { Metadata } from 'next';
import Link from 'next/link';
import { JourneyLanes } from '@/components/journey/JourneyLanes';
import { JourneyList } from '@/components/journey/JourneyList';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { getEducation, getExperience, getProjects } from '@/lib/content';
import { yearOf } from '@/lib/dates';
import { journeyEntries, laneSpans, shortInstitution, shortRole } from '@/lib/journey';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Journey: education and career',
  description:
    'The education and career of Hrishikesh Kochale on one timeline: a Bachelor of Mechanical Engineering, an MS in Technology Management from Illinois, an Executive MS in Data Analytics from McDaniel College, and analyst roles from manufacturing to AI.',
  path: '/journey',
});

export default async function JourneyPage() {
  const [education, experience, projects] = await Promise.all([getEducation(), getExperience(), getProjects()]);
  const entries = journeyEntries(education, experience);
  const firstWork = [...experience].sort((a, b) => (yearOf(a.start) ?? 0) - (yearOf(b.start) ?? 0))[0];
  const current = experience.find((e) => !e.end);
  const building = projects.filter((p) => p.categories.includes('product'));
  const graded = education.filter((e) => e.gpa);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Journey', path: '/journey' }])} />
      <PageHeader
        world="professional"
        title="From mechanical engineering to AI in production."
        lede="Three degrees and every role on one timeline: how an engineer became a data and AI analyst, and what each step added."
        aside={
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-1">
            <div>
              <dt className="meta">Degrees</dt>
              <dd className="figure-num mt-1 text-[2rem]">{education.length}</dd>
            </div>
            {firstWork ? (
              <div>
                <dt className="meta">Working since</dt>
                <dd className="figure-num mt-1 text-[2rem]">{yearOf(firstWork.start)}</dd>
              </div>
            ) : null}
            {graded.map((e) => (
              <div key={e.slug}>
                <dt className="meta">GPA, {shortInstitution(e.institution)}</dt>
                <dd className="figure-num mt-1 text-[2rem]">{e.gpa}</dd>
              </div>
            ))}
          </dl>
        }
        art={<div className="measure-grid absolute inset-0 opacity-50" />}
      />

      <section aria-label="Timeline overview" className="pt-14">
        <div className="wrap">
          <JourneyLanes spans={laneSpans(education, experience)} now={new Date()} />
        </div>
      </section>

      <section aria-labelledby="chapters-title" className="section pt-16">
        <div className="wrap">
          <h2 id="chapters-title" className="sr-only">
            Every chapter
          </h2>
          <JourneyList entries={entries} />

          <div className="grid-12 gap-y-6 pt-12" data-world="professional">
            <div className="col-span-12 md:col-span-2">
              <p className="figure-num text-[clamp(2rem,3.4vw,3rem)] text-blue">Today</p>
            </div>
            <div className="col-span-12 md:col-span-7">
              <p className="lede max-w-[44ch]">
                {current ? `${shortRole(current.role)} at ${current.organization}. ` : ''}
                Both master&rsquo;s degrees complete
                {building.length ? `, and building ${building.map((p) => p.title).join(', ').replace(/, ([^,]*)$/, ' and $1')} on the side.` : '.'}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/projects" className="btn btn-solid">
                  See the projects
                </Link>
                <Link href="/work" className="btn">
                  The skills behind them
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
