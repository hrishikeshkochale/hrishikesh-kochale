import { NextResponse } from 'next/server';
import { getCorpus } from '@/lib/ai/corpus';

export const dynamic = 'force-static';

/** The public, published passages the assistant can draw on. Used for in-browser fallback retrieval. */
export async function GET() {
  const corpus = await getCorpus();
  return NextResponse.json(corpus, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
