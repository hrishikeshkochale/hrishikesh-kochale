import { ImageResponse } from 'next/og';
import fs from 'node:fs/promises';
import path from 'node:path';

export const OG_SIZE = { width: 1200, height: 630 };

async function font(file: string) {
  return fs.readFile(path.join(process.cwd(), 'src/fonts/og', file));
}

/** The social preview: navy ground, the meridian, the title and a quiet footer. */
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
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0A1324', color: '#EAF0F8', position: 'relative', padding: '72px 80px', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: 860, width: 2, background: '#5AAEFF' }} />
        <div style={{ position: 'absolute', left: 860, top: 0, right: 0, bottom: 0, display: 'flex', backgroundImage: 'linear-gradient(rgba(90,174,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(90,174,255,0.12) 1px, transparent 1px)', backgroundSize: '36px 36px' }} />
        <div style={{ display: 'flex', fontFamily: 'Plex Mono', fontSize: 22, color: '#97A5BC' }}>{kicker ?? 'hrishikesh kochale'}</div>
        <div style={{ display: 'flex', maxWidth: 760, fontFamily: italic ? 'Newsreader Italic' : 'Archivo', fontSize: size, lineHeight: 1.0, letterSpacing: italic ? -2 : -3, color: italic ? '#F2B661' : '#EAF0F8' }}>
          {title}
        </div>
        <div style={{ display: 'flex', fontFamily: 'Archivo', fontSize: 24, color: '#EAF0F8' }}>
          Hrishikesh Kochale
          <span style={{ color: '#97A5BC', marginLeft: 16 }}>Data and AI analyst</span>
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
