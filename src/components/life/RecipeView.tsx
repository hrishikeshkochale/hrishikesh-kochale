'use client';

import { useEffect, useMemo, useState } from 'react';
import { safeStorage } from '@/components/layout/events';
import { formatAmount, formatUnit, scaleAmount } from '@/lib/recipes';

type Ingredient = { group: string; amount: number | null; unit: string; item: string; note: string };

/**
 * The working part of a recipe: change servings and every amount rescales,
 * tick off ingredients and steps as you go (remembered on this device).
 */
export function RecipeView({ slug, baseServings, ingredients, steps }: { slug: string; baseServings: number; ingredients: Ingredient[]; steps: readonly string[] }) {
  const [servings, setServings] = useState(baseServings);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [done, setDone] = useState<Set<number>>(new Set());
  const key = `hk-recipe-${slug}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(safeStorage()?.getItem(key) ?? 'null') as { c?: string[]; d?: number[]; s?: number } | null;
      if (saved) {
        // Restores this device's progress after mount.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setChecked(new Set(saved.c ?? []));
        setDone(new Set(saved.d ?? []));
        if (saved.s && saved.s > 0) setServings(saved.s);
      }
    } catch {
      /* storage unavailable or malformed */
    }
  }, [key]);

  const persist = (c: Set<string>, d: Set<number>, s: number) => {
    safeStorage()?.setItem(key, JSON.stringify({ c: [...c], d: [...d], s }));
  };

  const groups = useMemo(() => {
    const map = new Map<string, Ingredient[]>();
    for (const ing of ingredients) {
      const g = ing.group || '';
      map.set(g, [...(map.get(g) ?? []), ing]);
    }
    return [...map.entries()];
  }, [ingredients]);

  const changeServings = (n: number) => {
    const next = Math.min(24, Math.max(1, n));
    setServings(next);
    persist(checked, done, next);
  };

  const toggleIngredient = (id: string) => {
    const next = new Set(checked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setChecked(next);
    persist(next, done, servings);
  };

  const toggleStep = (i: number) => {
    const next = new Set(done);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setDone(next);
    persist(checked, next, servings);
  };

  const reset = () => {
    setChecked(new Set());
    setDone(new Set());
    setServings(baseServings);
    safeStorage()?.removeItem(key);
  };

  const nextStep = steps.findIndex((_, i) => !done.has(i));

  return (
    <div className="grid-12 gap-y-14">
      <section aria-labelledby="ingredients-title" className="col-span-12 lg:col-span-4">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
            <h2 id="ingredients-title" className="h3 person">
              Ingredients
            </h2>
            <div className="flex items-center gap-1" role="group" aria-label="Servings">
              <button type="button" className="icon-btn border border-line" onClick={() => changeServings(servings - 1)} aria-label="Fewer servings" disabled={servings <= 1}>
                <span aria-hidden="true">−</span>
              </button>
              <output className="mono min-w-[5.5rem] text-center text-[0.9375rem]" aria-live="polite">
                {servings} {servings === 1 ? 'serving' : 'servings'}
              </output>
              <button type="button" className="icon-btn border border-line" onClick={() => changeServings(servings + 1)} aria-label="More servings">
                <span aria-hidden="true">+</span>
              </button>
            </div>
          </div>
          {groups.map(([group, items]) => (
            <div key={group || 'main'} className="mt-6">
              {group ? <h3 className="label mb-2">{group}</h3> : null}
              <ul>
                {items.map((ing) => {
                  const id = `${ing.group}-${ing.item}`;
                  const scaled = ing.amount ? scaleAmount(ing.amount, baseServings, servings) : 0;
                  const amount = scaled ? formatAmount(scaled, ing.unit) : '';
                  const isChecked = checked.has(id);
                  return (
                    <li key={id}>
                      <label className="flex cursor-pointer items-baseline gap-3 border-b border-line py-2.5">
                        <input type="checkbox" checked={isChecked} onChange={() => toggleIngredient(id)} className="h-4 w-4 translate-y-[3px] accent-[var(--gold)]" />
                        <span className={`flex-1 ${isChecked ? 'text-muted line-through' : ''}`}>
                          {amount ? (
                            <span className="mono mr-1.5 text-[0.9375rem]">
                              {amount}
                              {ing.unit ? ` ${formatUnit(ing.unit, scaled)}` : ''}
                            </span>
                          ) : null}
                          {ing.item}
                          {ing.note ? <span className="text-muted">, {ing.note}</span> : null}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p className="meta mt-4">
            {checked.size} of {ingredients.length} ready.{' '}
            {checked.size || done.size || servings !== baseServings ? (
              <button type="button" className="link" onClick={reset}>
                Start over
              </button>
            ) : null}
          </p>
        </div>
      </section>

      <section aria-labelledby="method-title" className="col-span-12 lg:col-span-7 lg:col-start-6">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
          <h2 id="method-title" className="h3 person">
            Method
          </h2>
          <p className="meta">
            {done.size} of {steps.length} steps done
          </p>
        </div>
        <ol>
          {steps.map((step, i) => {
            const isDone = done.has(i);
            const isNext = i === nextStep;
            return (
              <li key={i} className={`grid grid-cols-[3rem_1fr_auto] items-start gap-4 border-b border-line py-6 transition-opacity ${isDone ? 'opacity-45' : ''}`}>
                <span className={`mono pt-1 text-[0.875rem] ${isNext ? 'text-gold' : 'text-muted'}`}>{String(i + 1).padStart(2, '0')}</span>
                <p className={`font-serif text-[1.1875rem] leading-relaxed ${isNext ? 'text-fg' : ''}`}>{step}</p>
                <button type="button" className="tag cursor-pointer" aria-pressed={isDone} onClick={() => toggleStep(i)}>
                  {isDone ? 'Done' : 'Mark done'}
                  <span className="sr-only"> step {i + 1}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
