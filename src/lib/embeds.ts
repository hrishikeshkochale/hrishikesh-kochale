/** Turns a share link into an embeddable URL for Spotify, Apple Music or YouTube. Returns null if unsupported. */
export function embedUrl(platform: string, url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (platform === 'spotify' && u.hostname.endsWith('spotify.com')) {
      const path = u.pathname.replace(/^\/(embed\/)?/, '');
      return `https://open.spotify.com/embed/${path}`;
    }
    if (platform === 'apple' && u.hostname.endsWith('music.apple.com')) {
      return `https://embed.music.apple.com${u.pathname}`;
    }
    if (platform === 'youtube') {
      const list = u.searchParams.get('list');
      if (list) return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}`;
      const id = u.hostname === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v');
      if (id) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`;
    }
  } catch {
    return null;
  }
  return null;
}
