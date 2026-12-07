import { isFlatItem } from "@/domain/catalogue";
import type { Item } from "@/domain/types";
import { ItemTopView } from "./ItemTopView";

const NORMAL = { fill: "var(--furn)", line: "var(--furn-line)", inner: "var(--surface)" };
const SELECTED = { fill: "var(--accent-soft)", line: "var(--accent)", inner: "var(--accent-soft)" };

/** Rugs first so everything else stands on them. */
export function Items({
  items,
  selectedId,
  dim = false,
}: {
  readonly items: readonly Item[];
  readonly selectedId?: string | null;
  readonly dim?: boolean;
}) {
  const ordered = [...items].sort((a, b) => Number(isFlatItem(b)) - Number(isFlatItem(a)));
  return (
    <g opacity={dim ? 0.35 : 1}>
      {ordered.map((item) => (
        <g
          key={item.id}
          transform={`translate(${item.x} ${item.y}) rotate(${item.rotation})${item.mirrored ? " scale(-1 1)" : ""}`}
        >
          <ItemTopView item={item} palette={item.id === selectedId ? SELECTED : NORMAL} />
        </g>
      ))}
    </g>
  );
}
