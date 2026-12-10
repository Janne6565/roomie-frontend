import { useLiveQuery } from "dexie-react-hooks";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { NumberField } from "@/components/NumberField";
import { cn } from "@/lib/utils";
import { firstName } from "@/local/access";
import { db } from "@/local/db";
import { useAppSelector } from "@/store/hooks";

/** The 300 px properties column: a title block, then sections split by hairlines. */
export function Panel({
  title,
  sub,
  actions,
  children,
  label,
}: {
  readonly title: string;
  readonly sub?: string;
  readonly actions?: ReactNode;
  readonly children: ReactNode;
  readonly label: string;
}) {
  return (
    <aside
      aria-label={label}
      className="flex w-[300px] min-w-[260px] shrink-0 flex-col overflow-x-hidden overflow-y-auto border-l border-line bg-surface max-md:hidden"
    >
      <div className="flex items-center justify-between border-b border-line px-[18px] pt-4 pb-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[15px] font-bold">{title}</span>
          {sub && <span className="text-xs text-muted">{sub}</span>}
        </div>
        {actions}
      </div>
      <ReadOnlyFields>{children}</ReadOnlyFields>
    </aside>
  );
}

/** For a viewer, or while previewing someone's version, every control in the panel is disabled. */
function ReadOnlyFields({ children }: { readonly children: ReactNode }) {
  const { t } = useTranslation();
  const viewer = useAppSelector((s) => s.editor.readOnly);
  const previewing = useAppSelector((s) => s.editor.preview !== null);
  const apartmentId = useAppSelector((s) => s.editor.apartmentId);
  const owner = useLiveQuery(
    async () => (apartmentId ? (await db.apartments.get(apartmentId))?.owner?.name : undefined),
    [apartmentId],
  );
  if (!viewer && !previewing) return <>{children}</>;
  return (
    <>
      <fieldset disabled className="m-0 flex min-w-0 flex-col border-0 p-0">
        {children}
      </fieldset>
      {viewer && (
        <p className="mx-[18px] mt-auto mb-4 flex gap-2 rounded-xl border border-line bg-surface2 px-3 py-2.5 text-[12.5px] leading-[1.45] text-ink2">
          <Icon name="eye" size={16} className="mt-px shrink-0 text-muted" />
          {t("collab.viewOnlyPanel", { owner: firstName(owner ?? t("collab.someone")) })}
        </p>
      )}
    </>
  );
}

export function PanelSection({
  title,
  children,
  className,
}: {
  readonly title?: string;
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-2.5 border-b border-line px-[18px] py-3.5", className)}>
      {title && <h3 className="m-0 text-[11px] font-bold tracking-[0.06em] text-muted uppercase">{title}</h3>}
      {children}
    </section>
  );
}

interface PropertyNumberProps {
  readonly label: string;
  readonly value: number;
  readonly unit: string;
  readonly onCommit: (value: number) => void;
  readonly min?: number;
  readonly max?: number;
  readonly decimals?: number;
  readonly disabled?: boolean;
  readonly adornment?: ReactNode;
}

/** Label on the left, a 128 px measurement field on the right, as in the design's panels. */
export function PropertyNumber({ label, adornment, ...field }: PropertyNumberProps) {
  return (
    <div className="flex items-center justify-between gap-2.5 text-[13px] text-ink2">
      <span className="flex items-center gap-1.5">
        {label}
        {adornment}
      </span>
      <NumberField label={label} {...field} compact className="w-32 [&>label]:sr-only" />
    </div>
  );
}

/** Buttons side by side; when their labels are too long for one row (German), each takes a row. */
export function PanelFooter({ children }: { readonly children: ReactNode }) {
  return <div className="mt-auto flex flex-wrap gap-2 px-[18px] py-3.5 [&>*]:grow">{children}</div>;
}

export function PanelNote({ children }: { readonly children: ReactNode }) {
  return (
    <p className="m-0 rounded-xl bg-surface2 px-3 py-2.5 text-xs leading-normal text-muted">{children}</p>
  );
}
