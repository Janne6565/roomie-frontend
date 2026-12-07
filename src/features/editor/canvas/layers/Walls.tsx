import type { OpeningFrame, WallShape } from "./geometryPaths";

/** Walls as thick strokes in plan metres, with openings cut in and drawn on top. */
export function Walls({
  walls,
  openings,
  dim = false,
  opacity = dim ? 0.55 : 1,
}: {
  readonly walls: readonly WallShape[];
  readonly openings: readonly OpeningFrame[];
  readonly dim?: boolean;
  readonly opacity?: number;
}) {
  return (
    <g opacity={opacity}>
      <g stroke="var(--wall)" fill="none" strokeLinejoin="miter">
        {walls.map((w) => (
          <path
            key={w.wall.id}
            d={w.d}
            strokeWidth={w.wall.thickness}
            strokeLinecap={w.curved ? "butt" : "square"}
          />
        ))}
      </g>
      {openings.map((f) => (
        <OpeningGlyph key={f.opening.id} frame={f} />
      ))}
    </g>
  );
}

const hair = { vectorEffect: "non-scaling-stroke" as const };

function OpeningGlyph({ frame }: { readonly frame: OpeningFrame }) {
  const { opening, wall, centre, angle } = frame;
  const w = opening.width;
  const depth = wall.thickness + 0.03;
  const half = w / 2;
  return (
    <g transform={`translate(${centre.x} ${centre.y}) rotate(${angle})`}>
      {opening.kind === "window" ? (
        <>
          <rect x={-half} y={-depth / 2} width={w} height={depth} fill="var(--glass)" />
          <line x1={-half} y1={0} x2={half} y2={0} stroke="var(--wall)" strokeWidth={2.2} {...hair} />
          <line
            x1={-half}
            y1={-depth / 2}
            x2={-half}
            y2={depth / 2}
            stroke="var(--wall)"
            strokeWidth={1.8}
            {...hair}
          />
          <line
            x1={half}
            y1={-depth / 2}
            x2={half}
            y2={depth / 2}
            stroke="var(--wall)"
            strokeWidth={1.8}
            {...hair}
          />
        </>
      ) : (
        <>
          <rect x={-half} y={-depth / 2} width={w} height={depth} fill="var(--room-fill)" />
          {opening.kind === "door" ? (
            <DoorSwing width={w} hinge={opening.hinge} swing={opening.swing} />
          ) : (
            <OpeningJambs half={half} depth={depth} />
          )}
        </>
      )}
    </g>
  );
}

function DoorSwing({
  width,
  hinge,
  swing,
}: {
  readonly width: number;
  readonly hinge: "a" | "b";
  readonly swing: "left" | "right";
}) {
  const hx = hinge === "a" ? -width / 2 : width / 2;
  const fx = -hx;
  const dir = swing === "left" ? -1 : 1;
  const leafEnd = { x: hx, y: dir * width };
  // Quarter circle from the open leaf's tip back to the far jamb.
  const sweep = (hinge === "a") === (dir === -1) ? 1 : 0;
  return (
    <g stroke="var(--muted)" fill="none">
      <line x1={hx} y1={0} x2={leafEnd.x} y2={leafEnd.y} strokeWidth={1.8} {...hair} />
      <path
        d={`M${leafEnd.x} ${leafEnd.y} A${width} ${width} 0 0 ${sweep} ${fx} 0`}
        strokeWidth={1.4}
        strokeDasharray="4 4"
        {...hair}
      />
    </g>
  );
}

function OpeningJambs({ half, depth }: { readonly half: number; readonly depth: number }) {
  return (
    <g stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="3 3" {...hair}>
      <line x1={-half} y1={-depth / 2} x2={-half} y2={depth / 2} {...hair} />
      <line x1={half} y1={-depth / 2} x2={half} y2={depth / 2} {...hair} />
    </g>
  );
}
