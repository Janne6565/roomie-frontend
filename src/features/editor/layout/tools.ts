import type { LayoutTool } from "@/store/editorSlice";
import type { RailTool } from "../shell/ToolRail";

export const LAYOUT_SHORTCUTS: Record<string, LayoutTool> = {
  v: "select",
  w: "wall",
  r: "room",
  d: "door",
  n: "window",
  o: "opening",
  m: "measure",
  i: "image",
  t: "trace",
  a: "area",
};

export function layoutTools(label: (tool: LayoutTool) => string): RailTool<LayoutTool>[] {
  const tool = (
    id: LayoutTool,
    icon: RailTool<LayoutTool>["icon"],
    shortcut: string,
    dividerBefore = false,
  ): RailTool<LayoutTool> => ({
    id,
    icon,
    label: label(id),
    shortcut,
    dividerBefore,
  });
  return [
    tool("select", "select", "V"),
    tool("wall", "wall", "W"),
    tool("room", "room", "R"),
    tool("door", "door", "D"),
    tool("window", "window", "N"),
    tool("opening", "opening", "O"),
    tool("measure", "measure", "M"),
    tool("image", "image", "I", true),
    tool("trace", "trace", "T"),
    tool("area", "area", "A"),
  ];
}
