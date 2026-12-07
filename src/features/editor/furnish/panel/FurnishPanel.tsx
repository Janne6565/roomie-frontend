import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/store/hooks";
import { RoomPanel } from "../../layout/panels/RoomPanel";
import { Panel, PanelNote, PanelSection } from "../../shell/Panel";
import { ItemPanel } from "./ItemPanel";

export function FurnishPanel() {
  const { t } = useTranslation();
  const selection = useAppSelector((s) => s.editor.selection);
  const count = useAppSelector((s) => s.editor.plan.items.length);
  if (selection?.kind === "item") return <ItemPanel itemId={selection.id} />;
  if (selection?.kind === "room") return <RoomPanel at={selection} />;
  return (
    <Panel
      label={t("layout.panel.label")}
      title={t("furnish.panel.title")}
      sub={t("furnish.summary", { count })}
    >
      <PanelSection>
        <PanelNote>{t("furnish.panel.hint")}</PanelNote>
      </PanelSection>
    </Panel>
  );
}
