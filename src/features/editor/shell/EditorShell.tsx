import { Link, Outlet } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { ConflictCard, LostAccessDialog, PulledNotice, ViewOnlyBanner } from "../collab";
import { TopBar } from "./TopBar";
import { useEditorShellLogic } from "./useEditorShellLogic";

/** Loads the apartment into the editor store, autosaves it and frames the three modes. */
export function EditorShell() {
  const { t } = useTranslation();
  const shell = useEditorShellLogic();
  if (shell.state === "missing") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <Icon name="warn" size={32} className="text-muted" />
        <h1 className="m-0 text-[22px] font-bold">{t("notFound.title")}</h1>
        <p className="m-0 text-sm text-muted">{t("notFound.body")}</p>
        <Link to="/apartments">
          <Button variant="secondary" icon="chevLeft">
            {t("notFound.back")}
          </Button>
        </Link>
      </div>
    );
  }
  if (shell.state === "loading" || !shell.apartment) return <div className="h-full bg-bg" />;
  return (
    <div className="flex h-full flex-col overflow-hidden bg-bg">
      <TopBar apartment={shell.apartment} />
      <div className="relative flex min-h-0 flex-1 flex-col">
        <Outlet />
        <div className="pointer-events-none absolute top-0 right-[300px] left-[76px] h-full max-md:right-0 [&>*]:pointer-events-auto">
          <ViewOnlyBanner apartment={shell.apartment} />
          <ConflictCard apartment={shell.apartment} />
          <PulledNotice apartment={shell.apartment} />
        </div>
      </div>
      <LostAccessDialog apartment={shell.apartment} />
    </div>
  );
}
