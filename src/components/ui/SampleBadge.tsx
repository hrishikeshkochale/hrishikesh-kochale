export function SampleBadge({ show, label = "Sample" }: { show?: boolean | null; label?: string }) {
  if (!show) return null;
  return (
    <span className="sample-badge" title="Sample content. Replace it in the admin or switch off sample content in Site settings.">
      {label}
    </span>
  );
}

export function DraftBadge({ status }: { status?: string | null }) {
  if (status !== 'draft') return null;
  return <span className="sample-badge" style={{ borderStyle: 'solid' }}>Draft</span>;
}

/** Shown beside derived numbers when sample entries contributed to them. */
export function SampleNote({ show }: { show?: boolean }) {
  if (!show) return null;
  return <p className="meta mt-3">Includes sample entries.</p>;
}
