import { useTranslation } from "react-i18next";
import { PlanCanvas } from "../canvas/PlanCanvas";
import { StatusBar } from "../shell/StatusBar";
import { ToolRail } from "../shell/ToolRail";
import { Catalogue } from "./catalogue/Catalogue";
import { FurnishUiProvider } from "./furnishUi";
import { FurnishHud } from "./hud/FurnishHud";
import { FurnishPanel } from "./panel/FurnishPanel";
import { furnishTools } from "./tools";
import { useFurnishMode } from "./useFurnishMode";

export function FurnishMode() {
  return (
    <FurnishUiProvider>
      <FurnishBody />
    </FurnishUiProvider>
  );
}

function FurnishBody() {
  const { t } = useTranslation();
  const m = useFurnishMode();
  return (
    <>
      <div className="flex min-h-0 flex-1">
        <ToolRail
          label={t("furnish.tools")}
          tools={furnishTools((tool) => t(`furnish.tool.${tool}`))}
          active={m.tool}
          onChoose={m.chooseTool}
        />
        <Catalogue />
        <PlanCanvas label={t("layout.canvas")} handlers={m.handlers} world={m.world} overlay={m.overlay}>
          <FurnishHud />
        </PlanCanvas>
        <FurnishPanel />
      </div>
      <StatusBar info={m.info} />
    </>
  );
}
