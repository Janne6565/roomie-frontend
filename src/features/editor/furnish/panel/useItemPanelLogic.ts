import { genericItem, seatCount } from "@/domain/catalogue";
import { overlapsOf } from "@/domain/furnish";
import { deleteItem, duplicateItem, updateItem } from "@/domain/operations";
import type { Item } from "@/domain/types";
import { planEdited, selected } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useFurnishUi } from "../furnishUi";

export function useItemPanelLogic(itemId: string) {
  const dispatch = useAppDispatch();
  const plan = useAppSelector((s) => s.editor.plan);
  const ui = useFurnishUi();
  const item = plan.items.find((i) => i.id === itemId);
  const generic = item?.source === "generic" ? genericItem(item.type) : undefined;
  const overlaps = item ? overlapsOf(plan, item.id) : [];
  const first = overlaps[0];
  const update = (patch: Partial<Item>) => dispatch(planEdited({ plan: updateItem(plan, itemId, patch) }));
  return {
    item,
    generic,
    ui,
    overlaps,
    overlapName: first ? plan.items.find((i) => i.id === first.otherId)?.name : undefined,
    seats: generic?.shape === "sofa" && item ? seatCount(item.width) : null,
    update,
    nudgeApart: () => {
      if (!item || !first) return;
      const extra = 0.01;
      const len = Math.hypot(first.push.x, first.push.y) || 1;
      update({
        x: Math.round((item.x + first.push.x + (first.push.x / len) * extra) * 100) / 100,
        y: Math.round((item.y + first.push.y + (first.push.y / len) * extra) * 100) / 100,
      });
    },
    duplicate: () => {
      const copy = duplicateItem(plan, itemId);
      dispatch(planEdited({ plan: copy.plan }));
      if (copy.itemId) dispatch(selected({ kind: "item", id: copy.itemId }));
    },
    remove: () => {
      dispatch(planEdited({ plan: deleteItem(plan, itemId) }));
      dispatch(selected(null));
    },
  };
}
