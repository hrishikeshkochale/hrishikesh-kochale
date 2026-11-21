import { ImageResponse } from 'next/og';
import fs from 'node:fs/promises';
import path from 'node:path';

export const OG_SIZE = { width: 1200, height: 630 };

async function font(file: string) {
  return fs.readFile(path.join(process.cwd(), 'src/fonts/og', file));
}

/** The social preview: obsidian ground, the meridian, a serif title and a quiet footer. */
export async function renderOg({ title, kicker, italic = false }: { title: string; kicker?: string; italic?: boolean }) {
  const [serif, serifItalic, sans, mono] = await Promise.all([
    font('newsreader-300.woff'),
    font('newsreader-300-italic.woff'),
    font('archivo-500.woff'),
    font('plex-mono-400.woff'),
  ]);
  const size = title.length > 60 ? 64 : title.length > 34 ? 80 : 104;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0B0D10', color: '#F5F2EB', position: 'relative', padding: '72px 80px', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: 860, width: 1, background: '#C6A87C' }} />
        <div style={{ position: 'absolute', left: 860, top: 0, right: 0, bottom: 0, display: 'flex', backgroundImage: 'linear-gradient(rgba(112,152,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(112,152,255,0.10) 1px, transparent 1px)', backgroundSize: '36px 36px' }} />
        <div style={{ display: 'flex', fontFamily: 'Plex Mono', fontSize: 22, color: '#8A9099' }}>{kicker ?? 'hrishikesh kochale'}</div>
        <div style={{ display: 'flex', maxWidth: 760, fontFamily: italic ? 'Newsreader Italic' : 'Newsreader', fontSize: size, lineHeight: 1.0, letterSpacing: -2, color: italic ? '#C6A87C' : '#F5F2EB' }}>
          {title}
        </div>
        <div style={{ display: 'flex', fontFamily: 'Archivo', fontSize: 24, color: '#F5F2EB' }}>
          Hrishikesh Kochale
          <span style={{ color: '#8A9099', marginLeft: 16 }}>Building with intelligence. Living with curiosity.</span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Newsreader', data: serif, weight: 300, style: 'normal' },
        { name: 'Newsreader Italic', data: serifItalic, weight: 300, style: 'italic' },
        { name: 'Archivo', data: sans, weight: 500, style: 'normal' },
        { name: 'Plex Mono', data: mono, weight: 400, style: 'normal' },
      ],
    },
  );
}
