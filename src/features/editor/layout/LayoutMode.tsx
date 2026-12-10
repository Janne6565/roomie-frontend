import { useTranslation } from "react-i18next";
import { PlanCanvas } from "../canvas/PlanCanvas";
import { StatusBar } from "../shell/StatusBar";
import { ToolRail } from "../shell/ToolRail";
import { AreaView } from "./area/AreaView";
import { CanvasHud } from "./hud/CanvasHud";
import { LayoutUiProvider } from "./layoutUi";
import { LayoutPanel } from "./panels/LayoutPanel";
import { layoutTools } from "./tools";
import { useImageImport } from "./useImageImport";
import { useLayoutMode } from "./useLayoutMode";
import { type UnderlayImage, useUnderlayImage } from "./useUnderlayImage";

export function LayoutMode() {
  const imports = useImageImport();
  const image = useUnderlayImage(imports.apartmentId);
  return (
    <LayoutUiProvider pickImage={imports.pick}>
      <input
        ref={imports.inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={imports.onInput}
      />
      <LayoutModeBody image={image} importFile={imports.importFile} />
    </LayoutUiProvider>
  );
}

function LayoutModeBody({
  image,
  importFile,
}: {
  readonly image: UnderlayImage;
  readonly importFile: (file: File) => void;
}) {
  const { t } = useTranslation();
  const m = useLayoutMode(image);
  return (
    <>
      <div className="flex min-h-0 flex-1">
        <ToolRail
          label={t("layout.tools")}
          tools={layoutTools((tool) => t(`layout.tool.${tool}`))}
          active={m.tool}
          onChoose={m.chooseTool}
        />
        {m.tool === "area" ? (
          <AreaView image={image} onDropFile={importFile} />
        ) : (
          <PlanCanvas
            label={t("layout.canvas")}
            handlers={m.handlers}
            world={m.world}
            overlay={m.overlay}
            onDropFile={importFile}
          >
            <CanvasHud wall={m.wall} image={image} />
          </PlanCanvas>
        )}
        <LayoutPanel image={image} />
      </div>
      <StatusBar info={m.info} />
    </>
  );
}
