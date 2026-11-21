import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RecipeView } from '@/components/life/RecipeView';
import { Art } from '@/components/ui/Art';
import { JsonLd } from '@/components/ui/JsonLd';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { getRecipe, getRecipes, getSettings } from '@/lib/content';
import { formatAmount, formatDuration, formatUnit } from '@/lib/recipes';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata, recipeJsonLd } from '@/lib/seo';

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getRecipes()).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const r = await getRecipe(slug);
  if (!r) return {};
  return pageMetadata({ title: `${r.title}: recipe`, description: r.summary || `${r.title}, from the Experimental Kitchen.`, path: `/life/cooking/${slug}`, type: 'article' });
}

const KIND = { dish: 'Dish', cocktail: 'Cocktail', dessert: 'Dessert', bread: 'Bread' } as const;

export default async function RecipePage({ params }: Params) {
  await requireSection('cooking');
  const { slug } = await params;
  const [recipe, settings] = await Promise.all([getRecipe(slug), getSettings()]);
  if (!recipe) notFound();
  const ingredients = recipe.ingredients.map((i) => ({ group: i.group ?? '', amount: i.amount, unit: i.unit ?? '', item: i.item, note: i.note ?? '' }));
  const total = (recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0);

  return (
    <article data-world="person">
      <JsonLd
        data={[
          recipeJsonLd({
            name: recipe.title,
            description: recipe.summary ?? recipe.title,
            path: `/life/cooking/${slug}`,
            author: settings.name,
            servings: recipe.servings ?? 1,
            prepMinutes: recipe.prepMinutes,
            cookMinutes: recipe.cookMinutes,
            cuisine: recipe.cuisine,
            ingredients: ingredients.map((i) =>
              [i.amount ? formatAmount(i.amount, i.unit) : '', i.unit ? formatUnit(i.unit, i.amount ?? 0) : '', i.item].filter(Boolean).join(' '),
            ),
            steps: [...recipe.steps],
          }),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Cooking', path: '/life/cooking' },
            { name: recipe.title, path: `/life/cooking/${slug}` },
          ]),
        ]}
      />
      <header className="pt-[calc(var(--header-h)+clamp(2.5rem,6vw,5rem))]">
        <div className="wrap grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-7">
            <Link href="/life/cooking" className="link meta text-[0.9375rem]">
              The Experimental Kitchen
            </Link>
            <p className="mt-8 flex flex-wrap items-center gap-3 text-[0.8125rem] text-muted">
              {KIND[recipe.kind]}, {recipe.cuisine} <SampleBadge show={recipe.sample} />
              {recipe.signature ? <span className="tag">Signature</span> : null}
              {recipe.experiment ? <span className="tag">Still experimenting</span> : null}
            </p>
            <h1 className="display person mt-5 text-[clamp(3rem,7.5vw,6.5rem)]">{recipe.title}</h1>
            {recipe.summary ? <p className="lede mt-6">{recipe.summary}</p> : null}
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {recipe.prepMinutes ? (
                <div>
                  <dt className="meta">Prep</dt>
                  <dd className="mono mt-1">{formatDuration(recipe.prepMinutes)}</dd>
                </div>
              ) : null}
              {recipe.cookMinutes ? (
                <div>
                  <dt className="meta">Cook</dt>
                  <dd className="mono mt-1">{formatDuration(recipe.cookMinutes)}</dd>
                </div>
              ) : null}
              {total ? (
                <div>
                  <dt className="meta">Total</dt>
                  <dd className="mono mt-1">{formatDuration(total)}</dd>
                </div>
              ) : null}
              <div>
                <dt className="meta">Serves</dt>
                <dd className="mono mt-1">{recipe.servings}</dd>
              </div>
            </dl>
          </div>
          <div className="col-span-12 lg:col-span-5">
            <Art src={recipe.photo} alt={recipe.title} seed={`recipe-${slug}`} className="aspect-[4/5]" priority />
          </div>
        </div>
      </header>

      {recipe.story ? (
        <section aria-label="The story behind it" className="wrap mt-16 grid-12">
          <div className="col-span-12 border-l border-[var(--gold)] pl-6 lg:col-span-8">
            <Paragraphs text={recipe.story} className="person font-serif text-[1.375rem] leading-snug" />
          </div>
        </section>
      ) : null}

      <div className="wrap py-[clamp(3.5rem,7vw,6rem)]">
        <RecipeView slug={slug} baseServings={recipe.servings ?? 1} ingredients={ingredients} steps={recipe.steps} />
      </div>

      {recipe.tips ? (
        <section aria-labelledby="tips" className="border-t border-line">
          <div className="wrap grid-12 gap-y-6 py-14">
            <h2 id="tips" className="h3 person col-span-12 lg:col-span-4">
              Notes and variations
            </h2>
            <Paragraphs text={recipe.tips} className="prose col-span-12 lg:col-span-7 lg:col-start-6" />
          </div>
        </section>
      ) : null}
    </article>
  );
}
