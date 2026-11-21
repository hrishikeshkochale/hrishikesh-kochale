import 'server-only';
import { notFound } from 'next/navigation';
import { getSettings } from '@/lib/content';

export type SectionKey = 'music' | 'travel' | 'hiking' | 'cooking' | 'sports' | 'journal' | 'lifeInData' | 'assistant';

/** Sections can be hidden in Site settings; a hidden section returns a 404. */
export async function requireSection(key: SectionKey) {
  const settings = await getSettings();
  if (!settings.sections[key]) notFound();
  return settings;
}
