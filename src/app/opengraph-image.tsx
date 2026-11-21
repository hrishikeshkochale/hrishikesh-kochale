import { renderOg, OG_SIZE } from '@/lib/og';

export const alt = 'Hrishikesh Kochale: Building with intelligence. Living with curiosity.';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image() {
  return renderOg({ title: 'Building with intelligence. Living with curiosity.', kicker: 'hrishikesh kochale' });
}
