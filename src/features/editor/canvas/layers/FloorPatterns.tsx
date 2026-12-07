/**
 * Floor finishes as SVG patterns in plan metres, so planks stay 22 cm wide at every zoom.
 * Rendered once inside the scaled world group.
 */
export function FloorPatterns() {
  return (
    <defs>
      <pattern id="floor-oak" width="1.2" height="0.22" patternUnits="userSpaceOnUse">
        <rect width="1.2" height="0.22" fill="var(--floor-wood)" />
        <path d="M0 0.215H1.2M0.7 0V0.22" stroke="var(--line2)" strokeWidth="0.012" opacity=".55" />
      </pattern>
      <pattern id="floor-walnut" width="1.2" height="0.18" patternUnits="userSpaceOnUse">
        <rect width="1.2" height="0.18" fill="#8A6649" />
        <path d="M0 0.175H1.2M0.45 0V0.18" stroke="#6F5039" strokeWidth="0.012" />
      </pattern>
      <pattern id="floor-tile" width="0.3" height="0.3" patternUnits="userSpaceOnUse">
        <rect width="0.3" height="0.3" fill="var(--floor-tile)" />
        <path d="M0 0.295H0.3M0.295 0V0.3" stroke="var(--line2)" strokeWidth="0.012" />
      </pattern>
      <pattern id="floor-concrete" width="1" height="1" patternUnits="userSpaceOnUse">
        <rect width="1" height="1" fill="#C9C6BF" />
        <circle cx="0.3" cy="0.4" r="0.01" fill="#B3AFA7" />
        <circle cx="0.7" cy="0.8" r="0.008" fill="#B3AFA7" />
      </pattern>
      <pattern id="floor-terrazzo" width="0.5" height="0.5" patternUnits="userSpaceOnUse">
        <rect width="0.5" height="0.5" fill="#E8E3DA" />
        <circle cx="0.1" cy="0.12" r="0.018" fill="#C9A98C" />
        <circle cx="0.32" cy="0.3" r="0.012" fill="#8E9A8C" />
        <circle cx="0.4" cy="0.08" r="0.01" fill="#B8B1A6" />
        <circle cx="0.18" cy="0.41" r="0.014" fill="#B8B1A6" />
      </pattern>
      <pattern id="floor-carpet" width="0.1" height="0.1" patternUnits="userSpaceOnUse">
        <rect width="0.1" height="0.1" fill="#CFC6B8" />
        <circle cx="0.05" cy="0.05" r="0.006" fill="#BDB3A3" />
      </pattern>
    </defs>
  );
}
