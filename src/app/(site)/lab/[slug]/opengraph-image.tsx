import { getProject, getProjects } from '@/lib/content';
import { renderOg, OG_SIZE } from '@/lib/og';

export const alt = 'Project case study by Hrishikesh Kochale';
export const size = OG_SIZE;
export const contentType = 'image/png';

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  return renderOg({ title: project?.title ?? 'The Innovation Lab', kicker: 'the innovation lab' });
}
