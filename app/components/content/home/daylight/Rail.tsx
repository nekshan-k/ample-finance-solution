'use client';

const stops = [
  { id: 'protect', label: 'Protect' },
  { id: 'grow', label: 'Grow' },
  { id: 'achieve', label: 'Achieve' },
  { id: 'prove', label: 'Prove' },
  { id: 'act', label: 'Act' },
];

/** Fixed chapter spine on the right; the active dot is lit by Scene via data-active. */
export function Rail() {
  return (
    <nav className="dl-rail" aria-label="Jump to a chapter">
      {stops.map((s) => (
        <a key={s.id} href={`#${s.id}`} data-rail-target={s.id} data-active="false">
          <span className="dl-rail-label">{s.label}</span>
          <span className="dl-rail-dot" aria-hidden />
        </a>
      ))}
    </nav>
  );
}
