import type { Metadata } from 'next';
import Link from 'next/link';
import { Art } from '@/components/ui/Art';
import { EmptyState } from '@/components/ui/EmptyState';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getRecipes, type Recipe } from '@/lib/content';
import { formatDuration } from '@/lib/recipes';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Cooking: The Experimental Kitchen',
  description: 'A personal cookbook: signature dishes, experiments and cocktails, with adjustable servings and ingredient checklists.',
  path: '/life/cooking',
});

function RecipeCard({ r, large = false }: { r: Recipe; large?: boolean }) {
  const total = (r.prepMinutes ?? 0) + (r.cookMinutes ?? 0);
  return (
    <Link href={`/life/cooking/${r.slug}`} className="group block">
      <Art src={r.photo} alt={r.title} seed={`recipe-${r.slug}`} className={large ? 'aspect-[16/11]' : 'aspect-[4/3]'} tone={r.kind === 'cocktail' ? 'muted' : 'gold'} />
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
        <span>{r.cuisine}</span>
        {total ? <span className="mono">{formatDuration(total)}</span> : null}
        <span className="mono">serves {r.servings}</span>
        <SampleBadge show={r.sample} />
      </div>
      <h3 className={`person mt-2 transition-colors group-hover:text-gold ${large ? 'h2' : 'h3'}`}>{r.title}</h3>
      {r.summary ? <p className="mt-2 max-w-[48ch] text-[0.9375rem] text-muted">{r.summary}</p> : null}
    </Link>
  );
}

export default async function CookingPage() {
  await requireSection('cooking');
  const recipes = await getRecipes();
  const signature = recipes.filter((r) => r.signature);
  const experiments = recipes.filter((r) => r.experiment && !r.signature && r.kind !== 'cocktail');
  const cocktails = recipes.filter((r) => r.kind === 'cocktail');
  const rest = recipes.filter((r) => !signature.includes(r) && !experiments.includes(r) && !cocktails.includes(r));
  const cuisines = [...new Set(recipes.map((r) => r.cuisine).filter(Boolean))];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Life', path: '/life' },
          { name: 'Cooking', path: '/life/cooking' },
        ])}
      />
      <PageHeader
        world="person"
        title="The Experimental Kitchen."
        lede="Signature dishes, works in progress and the occasional cocktail. Every recipe scales to the table and keeps track of where you are."
        aside={
          <dl className="space-y-4 text-[0.9375rem]">
            <div>
              <dt className="meta">Recipes</dt>
              <dd className="mono mt-1 text-[1.5rem]">{recipes.length}</dd>
            </div>
            {cuisines.length ? (
              <div>
                <dt className="meta">Cuisines</dt>
                <dd className="person mt-1 font-serif text-[1.125rem]">{cuisines.join(', ')}</dd>
              </div>
            ) : null}
          </dl>
        }
      />

      {!recipes.length ? (
        <div className="wrap section">
          <EmptyState title="The kitchen is quiet">Add a recipe in the admin to open the cookbook.</EmptyState>
        </div>
      ) : null}

      {signature.length ? (
        <section aria-labelledby="signature" className="section" data-world="person">
          <div className="wrap">
            <SectionHeading id="signature" title="Signature dishes" italic />
            <ul className="grid gap-x-[var(--gutter)] gap-y-16 md:grid-cols-2">
              {signature.map((r, i) => (
                <li key={r.slug} className={i === 0 ? 'md:col-span-2 lg:w-[70%]' : ''}>
                  <RecipeCard r={r} large={i === 0} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {[
        { id: 'experiments', title: 'Still experimenting', items: experiments },
        { id: 'cocktails', title: 'Cocktail creations', items: cocktails },
        { id: 'more', title: 'More from the kitchen', items: rest },
      ]
        .filter((s) => s.items.length)
        .map((s) => (
          <section key={s.id} aria-labelledby={s.id} className="section border-t border-line" data-world="person">
            <div className="wrap">
              <SectionHeading id={s.id} title={s.title} italic />
              <ul className="grid gap-x-[var(--gutter)] gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {s.items.map((r) => (
                  <li key={r.slug}>
                    <RecipeCard r={r} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
    </>
  );
}
