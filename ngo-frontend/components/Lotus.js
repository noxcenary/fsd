// The lotus illustration as inline SVG so its colors follow the active theme
// (green in light mode, clay in dark mode) through the --lotus-* CSS variables.
export default function Lotus({ className }) {
  const lo = { stopColor: "var(--lotus-lo)" };
  const hi = { stopColor: "var(--lotus-hi)" };
  const line = { stroke: "var(--lotus-stroke)" };

  return (
    <svg className={className} viewBox="0 0 600 640" fill="none" role="img" aria-label="Lotus">
      <defs>
        <radialGradient id="lotus-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" style={hi} stopOpacity="0.3" />
          <stop offset="0.55" style={lo} stopOpacity="0.12" />
          <stop offset="1" style={lo} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lotus-fill" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" style={lo} stopOpacity="0.85" />
          <stop offset="1" style={hi} stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="lotus-fill-side" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" style={lo} stopOpacity="0.55" />
          <stop offset="1" style={hi} stopOpacity="0.18" />
        </linearGradient>
        <path id="lotus-petal" d="M0 0 C 62 -58 66 -178 0 -258 C -66 -178 -62 -58 0 0 Z" />
      </defs>

      <circle cx="300" cy="360" r="260" fill="url(#lotus-glow)" />

      <g style={line} strokeOpacity="0.28" strokeWidth="1.5">
        <ellipse cx="300" cy="448" rx="120" ry="16" />
        <ellipse cx="300" cy="452" rx="190" ry="26" strokeOpacity="0.2" />
        <ellipse cx="300" cy="456" rx="250" ry="34" strokeOpacity="0.13" />
      </g>

      <g transform="translate(300 440)" style={line}>
        <use href="#lotus-petal" transform="rotate(-74) scale(0.82)" fill="url(#lotus-fill-side)" strokeOpacity="0.45" strokeWidth="1.5" />
        <use href="#lotus-petal" transform="rotate(74) scale(0.82)" fill="url(#lotus-fill-side)" strokeOpacity="0.45" strokeWidth="1.5" />
        <use href="#lotus-petal" transform="rotate(-48) scale(0.95)" fill="url(#lotus-fill-side)" strokeOpacity="0.55" strokeWidth="1.5" />
        <use href="#lotus-petal" transform="rotate(48) scale(0.95)" fill="url(#lotus-fill-side)" strokeOpacity="0.55" strokeWidth="1.5" />
        <use href="#lotus-petal" transform="rotate(-24)" fill="url(#lotus-fill)" strokeOpacity="0.7" strokeWidth="1.5" />
        <use href="#lotus-petal" transform="rotate(24)" fill="url(#lotus-fill)" strokeOpacity="0.7" strokeWidth="1.5" />
        <use href="#lotus-petal" fill="url(#lotus-fill)" strokeOpacity="0.9" strokeWidth="2" />
      </g>
    </svg>
  );
}
