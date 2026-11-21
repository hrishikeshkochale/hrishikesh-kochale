'use client';

import { toast } from '@/components/layout/events';

export function ShareLinks({ url, title }: { url: string; title: string }) {
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className="tag cursor-pointer hover:text-fg"
        onClick={() =>
          navigator.clipboard
            ?.writeText(url)
            .then(() => toast('Link copied'))
            .catch(() => toast(url))
        }
      >
        Copy link
      </button>
      <a className="tag hover:text-fg" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`} target="_blank" rel="noopener">
        Share on LinkedIn
      </a>
      <a className="tag hover:text-fg" href={`https://x.com/intent/post?url=${encoded}&text=${text}`} target="_blank" rel="noopener">
        Share on X
      </a>
      <a className="tag hover:text-fg" href={`mailto:?subject=${text}&body=${encoded}`}>
        Email
      </a>
    </div>
  );
}
