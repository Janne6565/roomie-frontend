/** The design's little dial: a needle pointing where the item's front faces. */
export function RotationDial({ degrees, label }: { readonly degrees: number; readonly label: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className="relative size-14 flex-none rounded-full border-[1.5px] border-line2 bg-surface2"
    >
      <span
        className="absolute top-1/2 left-1/2 h-0.5 w-[22px] origin-left rounded-sm bg-accent"
        style={{ transform: `translateY(-50%) rotate(${degrees - 90}deg)` }}
      >
        <span className="absolute -top-[3px] -right-1 size-2 rounded-full bg-accent" />
      </span>
    </span>
  );
}
