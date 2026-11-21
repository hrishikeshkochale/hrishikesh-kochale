import { landSvg, linesSvg } from '@/lib/world';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return [{ layer: 'land.svg' }, { layer: 'lines.svg' }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ layer: string }> }) {
  const { layer } = await params;
  const body = layer === 'land.svg' ? landSvg() : layer === 'lines.svg' ? linesSvg() : null;
  if (!body) return new Response('Not found', { status: 404 });
  return new Response(body, {
    headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
