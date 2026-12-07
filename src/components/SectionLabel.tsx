import type { ReactNode } from "react";

/** The design's small uppercase panel headings. */
export function SectionLabel({
  children,
  aside,
}: {
  readonly children: ReactNode;
  readonly aside?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="m-0 text-[11px] font-bold tracking-[0.06em] text-muted uppercase">{children}</h3>
      {aside}
    </div>
  );
}
