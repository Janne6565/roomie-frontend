import { cn } from "@/lib/utils";

/** The house mark on the accent tile. Brand glyph, not an icon. */
export function LogoMark({ size = 32, className }: { readonly size?: number; readonly className?: string }) {
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center bg-accent text-on-accent", className)}
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
    >
      <svg
        viewBox="0 0 24 24"
        width={size * 0.6}
        height={size * 0.6}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M4 20V9l8-5 8 5v11H4zM4 13h7v7" />
      </svg>
    </span>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[19px] font-bold tracking-[-0.01em]">Roomie</span>
    </span>
  );
}
