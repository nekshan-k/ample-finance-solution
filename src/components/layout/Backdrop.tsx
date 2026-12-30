/* Aurora, grid and gold "payment" pulses. Static CSS plus transform animation. */
const across = [
  { top: "12rem", delay: "0s" },
  { top: "28rem", delay: "3.4s" },
  { top: "44rem", delay: "6.1s" },
];
const down = [
  { left: "12rem", delay: "1.8s" },
  { left: "68rem", delay: "7.2s" },
];

export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop-aurora" data-tone="teal" />
      <div className="backdrop-aurora" data-tone="gold" />
      <div className="backdrop-grid" />
      {across.map((p) => (
        <span key={p.top} className="pulse-x" style={{ top: p.top, animationDelay: p.delay }} />
      ))}
      {down.map((p) => (
        <span key={p.left} className="pulse-y" style={{ left: p.left, animationDelay: p.delay }} />
      ))}
    </div>
  );
}
