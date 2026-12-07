import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/Avatar";
import { IconButton } from "@/components/Button";
import { firstName, roleOf } from "@/local/access";
import type { LocalApartment } from "@/local/db";

const VISIBLE_MS = 8_000;

/** "Updated with Anna's changes": shown when a pull loaded someone else's newer version. */
export function PulledNotice({ apartment }: { readonly apartment: LocalApartment }) {
  const { t } = useTranslation();
  const pulled = apartment.pulled;
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!pulled?.by) return;
    const id = globalThis.setTimeout(() => setNow(Date.now()), VISIBLE_MS);
    return () => globalThis.clearTimeout(id);
  }, [pulled]);
  if (!pulled?.by || dismissedAt === pulled.at || now - pulled.at > VISIBLE_MS) return null;
  const name = firstName(pulled.by.name);
  const viewer = roleOf(apartment) === "viewer";
  return (
    <div
      role="status"
      className="absolute bottom-4 left-4 z-20 flex items-center gap-3 rounded-[14px] border border-line bg-surface py-2.5 pr-3 pl-2.5 text-[13px] text-ink shadow-pop"
    >
      <Avatar person={pulled.by} size={28} />
      <span>
        <b>{viewer ? t("collab.pulledViewerTitle", { name }) : t("collab.pulledTitle", { name })}</b>{" "}
        <span className="text-muted">{viewer ? t("collab.pulledViewerBody") : t("collab.pulledBody")}</span>
      </span>
      <IconButton icon="x" size={28} label={t("collab.dismiss")} onClick={() => setDismissedAt(pulled.at)} />
    </div>
  );
}
