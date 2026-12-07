import { Fragment } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { cn } from "@/lib/utils";
import { READ_TOOLS } from "@/store/editorSlice";
import { useAppSelector } from "@/store/hooks";

export interface RailTool<T extends string> {
  readonly id: T;
  readonly icon: IconName;
  readonly label: string;
  readonly shortcut: string;
  readonly dividerBefore?: boolean;
}

interface ToolRailProps<T extends string> {
  readonly label: string;
  readonly tools: readonly RailTool<T>[];
  readonly active: T;
  readonly onChoose: (tool: T) => void;
}

/** The 76 px tool column on the left of Layout and Furnish. */
export function ToolRail<T extends string>({ label, tools, active, onChoose }: ToolRailProps<T>) {
  const readOnly = useAppSelector((s) => s.editor.readOnly || s.editor.preview !== null);
  return (
    <aside
      aria-label={label}
      className="flex w-[76px] shrink-0 flex-col gap-1 overflow-auto border-r border-line bg-surface px-2 py-2.5"
    >
      {tools.map((tool) => (
        <Fragment key={tool.id}>
          {tool.dividerBefore && <div className="mx-1.5 my-1.5 h-px bg-line" />}
          <button
            type="button"
            aria-label={`${tool.label} (${tool.shortcut})`}
            aria-pressed={tool.id === active}
            title={`${tool.label} · ${tool.shortcut}`}
            onClick={() => onChoose(tool.id)}
            disabled={readOnly && !READ_TOOLS.has(tool.id)}
            className={cn(
              "relative flex flex-col items-center gap-[3px] rounded-xl pt-2 pb-1.5 text-[11px] font-medium disabled:opacity-35 disabled:hover:bg-transparent",
              tool.id === active ? "bg-accent-soft text-accent-ink" : "text-ink2 hover:bg-sunken",
            )}
          >
            <Icon name={tool.icon} size={20} strokeWidth={1.7} />
            {tool.label}
            <span className="absolute top-[5px] right-[7px] font-mono text-[9px] text-muted">
              {tool.shortcut}
            </span>
          </button>
        </Fragment>
      ))}
    </aside>
  );
}
