import { cn } from "@/lib/utils";
import { avatarTint, initials } from "@/local/access";
import type { Person } from "@/local/db";

const TINTS = {
  1: "bg-av1",
  2: "bg-av2",
  3: "bg-av3",
  4: "bg-av4",
} as const;

interface AvatarProps {
  readonly person: Person;
  readonly size?: number;
  /** A ring in the surface colour, for avatars that overlap in a stack. */
  readonly ring?: boolean;
  readonly className?: string;
}

/** Initials on one of four soft tints, picked from the account id so a person keeps their colour. */
export function Avatar({ person, size = 34, ring, className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-bold tracking-[.02em] text-av-ink",
        TINTS[avatarTint(person.id)],
        ring && "ring-2 ring-surface",
        className,
      )}
    >
      {initials(person.name)}
    </span>
  );
}

/** Up to `max` overlapping avatars. */
export function AvatarStack({
  people,
  size = 24,
  max = 3,
}: {
  readonly people: readonly Person[];
  readonly size?: number;
  readonly max?: number;
}) {
  return (
    <span className="flex items-center">
      {people.slice(0, max).map((p, i) => (
        <Avatar key={p.id} person={p} size={size} ring className={i === 0 ? undefined : "-ml-[7px]"} />
      ))}
    </span>
  );
}
