import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { addOpening, deleteWall, splitWall, updateWall } from "@/domain/operations";
import { planEdited, selected } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const button = "h-8 rounded-[9px] px-2.5 text-[13px] font-medium text-ink2 hover:bg-sunken";

/** Quick actions above the canvas for the selected wall. */
export function WallToolbar({ wallId }: { readonly wallId: string }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const plan = useAppSelector((s) => s.editor.plan);
  const wall = plan.walls.find((w) => w.id === wallId);
  if (!wall) return null;
  const curved = Math.abs(wall.bulge) > 1e-4;
  const edit = (next: typeof plan) => dispatch(planEdited({ plan: next }));
  return (
    <div className="absolute top-3.5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-[14px] bg-surface p-[5px] whitespace-nowrap shadow-pop">
      <span className="flex items-center gap-1.5 px-2.5 text-[13px] font-semibold">
        <Icon name={curved ? "arc" : "wall"} size={16} />
        {curved ? t("layout.wall.bay") : t("layout.wall.straight")}
      </span>
      {curved ? (
        <button
          type="button"
          className={`${button} bg-sunken text-ink`}
          onClick={() => edit(updateWall(plan, wallId, { bulge: 0 }))}
        >
          {t("layout.wall.straighten")}
        </button>
      ) : (
        <button
          type="button"
          className={button}
          onClick={() => edit(updateWall(plan, wallId, { bulge: 0.5 }))}
        >
          {t("layout.wall.curve")}
        </button>
      )}
      <button
        type="button"
        className={button}
        onClick={() => {
          const split = splitWall(plan, wallId, 0.5);
          if (split) {
            edit(split.plan);
            dispatch(selected({ kind: "corner", id: split.cornerId }));
          }
        }}
      >
        {t("layout.wall.split")}
      </button>
      <button
        type="button"
        className={button}
        onClick={() => {
          const added = addOpening(plan, wallId, 0.5, "window");
          edit(added.plan);
          dispatch(selected({ kind: "opening", id: added.openingId }));
        }}
      >
        {t("layout.wall.addWindow")}
      </button>
      <button
        type="button"
        aria-label={t("layout.wall.delete")}
        title={t("layout.wall.delete")}
        className="flex size-8 items-center justify-center rounded-[9px] text-danger hover:bg-danger-soft"
        onClick={() => {
          edit(deleteWall(plan, wallId));
          dispatch(selected(null));
        }}
      >
        <Icon name="trash" size={17} />
      </button>
    </div>
  );
}
