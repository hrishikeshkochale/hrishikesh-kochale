import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Hrishikesh Kochale',
    short_name: 'HK',
    description: 'Building with intelligence. Living with curiosity.',
    start_url: '/',
    display: 'browser',
    background_color: '#0B0D10',
    theme_color: '#0B0D10',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
