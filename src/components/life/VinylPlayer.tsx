'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SampleBadge } from '@/components/ui/SampleBadge';

export type Track = { title: string; src: string; credit?: string | null; recordedOn?: string | null; story?: string | null; sample?: boolean };

function fmt(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * A record player for authorized recordings. Real playback controls, a live
 * waveform from the audio itself, and nothing plays until the visitor presses play.
 */
export function VinylPlayer({ tracks }: { tracks: Track[] }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const track = tracks[index];

  const ensureAnalyser = useCallback(() => {
    if (analyserRef.current || !audioRef.current) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const source = ctx.createMediaElementSource(audioRef.current);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser).connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
    } catch {
      /* Visualisation is optional; playback still works. */
    }
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      return;
    }
    ensureAnalyser();
    try {
      await ctxRef.current?.resume();
      await audio.play();
      setError(null);
    } catch {
      setError('This recording could not be played. Try another browser or check the file.');
    }
  };

  const go = (next: number) => {
    const i = (next + tracks.length) % tracks.length;
    setIndex(i);
    setTime(0);
  };

  // When the track changes while playing, keep playing the new one.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.load();
    if (playing) audio.play().catch(() => setPlaying(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // Draw the waveform.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext('2d');
    if (!g) return;
    let frame = 0;
    const bars = 48;
    const data = new Uint8Array(64);
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const color = getComputedStyle(canvas).color;
      g.fillStyle = color;
      if (analyserRef.current && playing) analyserRef.current.getByteFrequencyData(data);
      const gap = 3;
      const bw = (w - gap * (bars - 1)) / bars;
      for (let i = 0; i < bars; i++) {
        const v = playing && analyserRef.current ? data[Math.floor((i / bars) * 48)] / 255 : 0.08 + 0.06 * Math.sin(i * 0.9);
        const bh = Math.max(2, v * h);
        g.globalAlpha = duration && (i / bars) * duration <= time ? 0.95 : 0.35;
        g.fillRect(i * (bw + gap), (h - bh) / 2, bw, bh);
      }
      if (playing) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [playing, time, duration]);

  if (!track) return null;

  return (
    <div className="grid-12 items-center gap-y-12">
      <div className="col-span-12 md:col-span-6 lg:col-span-5">
        <div className="relative mx-auto aspect-square w-full max-w-[30rem]">
          {/* Record */}
          <svg
            viewBox="0 0 400 400"
            className="absolute inset-0 h-full w-full"
            style={{ animation: 'vinyl-spin 6s linear infinite', animationPlayState: playing ? 'running' : 'paused' }}
            aria-hidden="true"
          >
            <circle cx="200" cy="200" r="196" fill="#08090B" />
            {Array.from({ length: 34 }, (_, i) => (
              <circle key={i} cx="200" cy="200" r={86 + i * 3.2} fill="none" stroke="#F5F2EB" strokeOpacity={i % 7 === 0 ? 0.12 : 0.045} />
            ))}
            <path d="M200 4 A196 196 0 0 1 396 200" fill="none" stroke="#F5F2EB" strokeOpacity="0.08" strokeWidth="18" />
            <circle cx="200" cy="200" r="74" fill="#C6A87C" />
            <circle cx="200" cy="200" r="74" fill="none" stroke="#0B0D10" strokeOpacity="0.25" />
            <text x="200" y="186" textAnchor="middle" fontSize="13" fill="#0B0D10" fontFamily="var(--font-serif)" fontStyle="italic">
              {track.title.length > 22 ? `${track.title.slice(0, 21)}…` : track.title}
            </text>
            <text x="200" y="226" textAnchor="middle" fontSize="9" fill="#0B0D10" fontFamily="var(--font-mono)" opacity="0.7">
              SIDE A {String(index + 1).padStart(2, '0')}
            </text>
            <circle cx="200" cy="200" r="5" fill="#0B0D10" />
          </svg>
          {/* Tonearm */}
          <svg
            viewBox="0 0 400 400"
            className="pointer-events-none absolute inset-0 h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transformOrigin: '93% 7%', transform: playing ? 'rotate(24deg)' : 'rotate(0deg)' }}
            aria-hidden="true"
          >
            <circle cx="372" cy="28" r="16" fill="var(--bg-raised)" stroke="var(--line-strong)" />
            <path d="M372 28 L356 210 L318 262" fill="none" stroke="var(--fg)" strokeWidth="4" strokeLinecap="round" />
            <rect x="304" y="256" width="24" height="14" rx="2" transform="rotate(-36 316 263)" fill="var(--fg)" />
          </svg>
        </div>
      </div>

      <div className="col-span-12 md:col-span-6 lg:col-span-6 lg:col-start-7">
        <p className="meta flex items-center gap-3">
          Now on the turntable <SampleBadge show={track.sample} />
        </p>
        <h3 className="h2 person mt-2">{track.title}</h3>
        <p className="meta mt-2 text-[0.9375rem]">{[track.credit, track.recordedOn].filter(Boolean).join(', ')}</p>
        {track.story ? <p className="body-copy mt-5 text-muted">{track.story}</p> : null}

        <audio
          ref={audioRef}
          src={track.src}
          preload="metadata"
          crossOrigin="anonymous"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => (index < tracks.length - 1 ? go(index + 1) : setPlaying(false))}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onError={() => setError('This recording could not be loaded.')}
        />

        <canvas ref={canvasRef} className="mt-8 h-16 w-full text-gold" aria-hidden="true" />

        <div className="mt-4">
          <label htmlFor="seek" className="sr-only">
            Seek
          </label>
          <input
            id="seek"
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={time}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (audioRef.current) audioRef.current.currentTime = v;
              setTime(v);
            }}
            className="w-full accent-[var(--gold)]"
            aria-valuetext={`${fmt(time)} of ${fmt(duration)}`}
          />
          <div className="mono mt-1 flex justify-between text-[0.75rem] text-muted">
            <span>{fmt(time)}</span>
            <span>{fmt(duration)}</span>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button type="button" className="icon-btn border border-line" onClick={() => go(index - 1)} disabled={tracks.length < 2} aria-label="Previous recording">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3 2v10M12 2 5 7l7 5Z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
          <button type="button" onClick={toggle} className="btn btn-solid min-w-[8rem] justify-center" aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="icon-btn border border-line" onClick={() => go(index + 1)} disabled={tracks.length < 2} aria-label="Next recording">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M11 2v10M2 2l7 5-7 5Z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </div>
        {error ? (
          <p className="mt-4 text-[0.9375rem]" role="alert">
            {error}
          </p>
        ) : null}

        {tracks.length > 1 ? (
          <ol className="mt-10 border-t border-line">
            {tracks.map((t, i) => (
              <li key={t.src + i}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? 'true' : undefined}
                  className={`flex w-full items-baseline justify-between gap-4 border-b border-line py-3 text-left ${i === index ? 'text-gold' : 'hover:text-gold'}`}
                >
                  <span className="person font-serif text-[1.125rem]">{t.title}</span>
                  <span className="mono text-[0.75rem] text-muted">{String(i + 1).padStart(2, '0')}</span>
                </button>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
