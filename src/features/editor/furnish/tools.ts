import type { FurnishTool } from "@/store/editorSlice";
import type { RailTool } from "../shell/ToolRail";

export const FURNISH_SHORTCUTS: Record<string, FurnishTool> = {
  v: "select",
  p: "place",
  r: "rotate",
  f: "floor",
  g: "rug",
  m: "measure",
};

export function furnishTools(label: (tool: FurnishTool) => string): RailTool<FurnishTool>[] {
  return [
    { id: "select", icon: "select", label: label("select"), shortcut: "V" },
    { id: "place", icon: "sofa", label: label("place"), shortcut: "P" },
    { id: "rotate", icon: "rotate", label: label("rotate"), shortcut: "R" },
    { id: "floor", icon: "parquet", label: label("floor"), shortcut: "F" },
    { id: "rug", icon: "rug", label: label("rug"), shortcut: "G" },
    { id: "measure", icon: "measure", label: label("measure"), shortcut: "M" },
  ];
}
