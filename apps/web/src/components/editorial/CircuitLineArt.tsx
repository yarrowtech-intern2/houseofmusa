/**
 * Decorative PCB-trace line art: orthogonal wires with 45°-chamfered turns
 * (how real circuit boards route traces, to avoid sharp signal-reflecting
 * corners), via dots at junctions/endpoints, and chip packages with pin
 * stubs. Purely ambient background texture - a static SVG (no per-frame
 * JS), sized to fill the empty space next to a short CTA line without
 * competing with it. Color comes entirely from `currentColor`, so the
 * consumer controls both the resting tint and any transition (e.g. fading
 * to the brand orange on scroll-into-view) with ordinary CSS.
 */
export function CircuitLineArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 420"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
    >
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        {/* Left trunk, chamfered up into the first chip */}
        <path d="M0 340 H120 L160 300 V180 L180 160 H260" />
        {/* Chip 1 pin stubs (left side) */}
        <path d="M260 180 H280 M260 200 H280" />
        {/* Chip 1 pin stubs (right side) feeding onward */}
        <path d="M340 170 H380 L400 150 V60 L420 40 H520 L540 60 V100" />
        <path d="M340 200 H400 L420 220 H480" />
        {/* Lower branch from the left trunk */}
        <path d="M120 340 V380 L140 400" />
        <path d="M160 300 H220 L240 320 V380 H300" />
        {/* Second chip's own tendrils, reaching right/down */}
        <path d="M480 260 H560 L580 280 V340 H640" />
        <path d="M480 300 H520 L540 320 V360" />
        <path d="M420 300 V260 L440 240" />
        {/* A lone trace crossing the top, unconnected to either chip - real
            boards always have a few routed elsewhere off-canvas. */}
        <path d="M0 80 H200 L220 60 V20" />
        <path d="M540 100 V160 L560 180 H640" />

        {/* Denser secondary routing layer - fills the remaining gaps */}
        <path d="M0 240 H60 L80 220 V140 L100 120 H180" />
        <path d="M180 120 H230 M180 140 H230" />
        <path d="M0 420 L40 380 H90 L110 400 V420" />
        <path d="M200 20 H320 L340 40 V100 L360 120 H420" />
        <path d="M230 130 V60 L250 40 H300" />
        <path d="M300 60 H340" />
        <path d="M360 240 H340 L320 260 V320 L340 340 H380" />
        <path d="M380 340 H420 L440 360 V420" />
        <path d="M480 60 H440 L420 80 V140 L440 160 H460" />
        <path d="M460 160 V200" />
        <path d="M560 20 V60 L580 80 H640" />
        <path d="M560 240 H600 L620 220 V140" />
        <path d="M620 140 L600 120 H560" />
        <path d="M300 380 H360 L380 400 V420" />
        <path d="M100 160 V240 L120 260 H160" />
        <path d="M160 260 H200" />
        <path d="M560 360 H520 L500 380 V420" />
        <path d="M0 140 H40" />
      </g>

      {/* Vias - small filled dots at endpoints/junctions */}
      <g fill="currentColor">
        <circle cx="120" cy="340" r="4" />
        <circle cx="140" cy="400" r="4" />
        <circle cx="300" cy="380" r="4" />
        <circle cx="220" cy="60" r="4" />
        <circle cx="540" cy="360" r="4" />
        <circle cx="640" cy="340" r="4" />
        <circle cx="640" cy="180" r="4" />
        <circle cx="540" cy="100" r="4" />

        <circle cx="80" cy="220" r="3.5" />
        <circle cx="110" cy="400" r="3.5" />
        <circle cx="340" cy="40" r="3.5" />
        <circle cx="250" cy="40" r="3.5" />
        <circle cx="320" cy="260" r="3.5" />
        <circle cx="440" cy="360" r="3.5" />
        <circle cx="420" cy="80" r="3.5" />
        <circle cx="460" cy="200" r="3.5" />
        <circle cx="580" cy="80" r="3.5" />
        <circle cx="620" cy="220" r="3.5" />
        <circle cx="380" cy="400" r="3.5" />
        <circle cx="120" cy="260" r="3.5" />
        <circle cx="500" cy="380" r="3.5" />
      </g>

      {/* Chip packages: rounded body + corner pads */}
      <g stroke="currentColor" strokeWidth="1.5">
        <rect x="260" y="160" width="80" height="48" rx="6" />
        <rect x="420" y="220" width="100" height="56" rx="6" />
        <rect x="180" y="104" width="50" height="36" rx="5" />
        <rect x="420" y="100" width="60" height="40" rx="5" />
        <rect x="320" y="240" width="40" height="100" rx="5" />
        <rect x="560" y="120" width="60" height="120" rx="5" />
      </g>
      <g fill="currentColor">
        <circle cx="260" cy="180" r="3" />
        <circle cx="260" cy="200" r="3" />
        <circle cx="340" cy="170" r="3" />
        <circle cx="340" cy="200" r="3" />
        <circle cx="420" cy="240" r="3" />
        <circle cx="420" cy="260" r="3" />
        <circle cx="520" cy="240" r="3" />
        <circle cx="480" cy="220" r="3" />
        <circle cx="480" cy="276" r="3" />

        <circle cx="180" cy="120" r="2.5" />
        <circle cx="230" cy="120" r="2.5" />
        <circle cx="420" cy="120" r="2.5" />
        <circle cx="480" cy="120" r="2.5" />
        <circle cx="320" cy="260" r="2.5" />
        <circle cx="360" cy="260" r="2.5" />
        <circle cx="320" cy="320" r="2.5" />
        <circle cx="360" cy="320" r="2.5" />
        <circle cx="560" cy="160" r="2.5" />
        <circle cx="620" cy="160" r="2.5" />
        <circle cx="560" cy="200" r="2.5" />
        <circle cx="620" cy="200" r="2.5" />
      </g>
    </svg>
  );
}
