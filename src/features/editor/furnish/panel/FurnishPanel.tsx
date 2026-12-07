import { useTranslation } from "react-i18next";
import { Switch } from "@/components/Switch";
import { useAppSelector } from "@/store/hooks";
import { RoomPanel } from "../../layout/panels/RoomPanel";
import { Panel, PanelNote, PanelSection } from "../../shell/Panel";
import { useFurnishUi } from "../furnishUi";
import { ItemPanel } from "./ItemPanel";

export function FurnishPanel() {
  const { t } = useTranslation();
  const selection = useAppSelector((s) => s.editor.selection);
  const count = useAppSelector((s) => s.editor.plan.items.length);
  const hasImage = useAppSelector((s) => s.editor.plan.underlay !== null);
  const ui = useFurnishUi();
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
      {hasImage && (
        <PanelSection>
          <Switch label={t("furnish.panel.showImage")} checked={ui.showImage} onChange={ui.setShowImage} />
        </PanelSection>
      )}
    </Panel>
  );
}
