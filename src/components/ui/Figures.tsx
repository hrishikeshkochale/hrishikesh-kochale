const FIGURE = /(~?\$?\d+(?:[.,]\d+)*(?:M|K)?\+?%?\+?)/g;

/** Sets the numbers in a sentence apart, so results can be scanned. */
export function Figures({ text }: { text: string }) {
  const parts = text.split(FIGURE);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="font-semibold tabular-nums text-fg">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
