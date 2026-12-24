/**
 * The fixed Daylight backdrop — a scroll-driven financial story. Brand-graded
 * finance photographs cross-fade scene by scene AND pan vertically as you move
 * down the page (dawn → growth → skyline → the record → night), driven by --sun
 * (written by Scene). Pure CSS; opacities set by Scene. aria-hidden, no pointer.
 *
 * Scenes map to chapters: hero/protect → grow → achieve → prove → act.
 */
const scenes = [
  '/journey/harbour-sm.webp',    // 0 — the calm foundation at first light
  '/journey/coins-sm.webp',      // 1 — growth
  '/journey/newyork-sm.webp',    // 2 — the view from the top
  '/journey/frankfurt-sm.webp',  // 3 — the financial record
  '/journey/dubai-night-sm.webp',// 4 — the lit city at night
];

export function Background() {
  return (
    <div className="dl-sky" aria-hidden>
      <div className="dl-scenes">
        {scenes.map((src, i) => (
          <div
            key={src}
            className={i === 0 ? 'dl-scene is-active' : 'dl-scene'}
            data-scene={i}
            style={{ backgroundImage: `url('${src}')` }}
          />
        ))}
      </div>
      <div className="dl-veil" />
    </div>
  );
}
