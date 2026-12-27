// ============ A FOE'S SHIELDS AND SHOTS, IN WORDS ============
// Said in one place for the two cards that tell them: the Field Guide's and the wave preview's (EnemyTooltip.jsx).

// the shield pips as the board draws them over a foe's head (render/statusfx.js PIP)
const PIP = [["#eef6ff", "M2 0h1v1h-1zM1 1h3v1h-3zM0 2h1v2h-1zM1 4h1v1h-1zM3 4h1v1h-1z"], ["#8ebcec", "M1 2h3v2h-3zM2 4h1v1h-1z"], ["#4f80c6", "M4 2h1v2h-1zM2 5h1v1h-1z"]];
export const Pips = ({ n }) => (
  <svg width={14 * n - 4} height="12" viewBox={`0 0 ${7 * n - 2} 6`} shapeRendering="crispEdges" role="img" aria-label={`${n} shield pip${n > 1 ? "s" : ""}`} style={{ verticalAlign: "-2px" }}>
    {Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${7 * i} 0)`}>{PIP.map(([c, d]) => <path key={c} fill={c} d={d} />)}</g>)}
  </svg>
);
export const shieldWords = (e) => (e.guard > 1 ? "only physical blows break them" : "only a physical blow breaks it");
export const shotWords = (e) => `${Math.round(e.rangedAtk)} / ${(e.rangedRate / 1000).toFixed(1)}s, at ${e.rangedRange} range`;
