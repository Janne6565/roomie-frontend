import { useNavigate, useParams, useRouterState } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useRef, useState } from "react";
import { EMPTY_PLAN, type Plan } from "@/domain/types";
import { savePlan } from "@/local/apartments";
import { db } from "@/local/db";
import { apartmentOpened, redone, saved, undone } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { isTyping } from "./keyboard";

const SAVE_DELAY_MS = 400;

export function useEditorShellLogic() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { apartmentId } = useParams({ from: "/apartments/$apartmentId" });
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const plan = useAppSelector((s) => s.editor.plan);
  const openedId = useAppSelector((s) => s.editor.apartmentId);
  const lastSaved = useRef<Plan | null>(null);

  // Meta (name, height, sync) stays live; the plan is loaded once and then owned by the editor.
  const apartment = useLiveQuery(() => db.apartments.get(apartmentId), [apartmentId]);

  useEffect(() => {
    let cancelled = false;
    setState("loading");
    void db.apartments.get(apartmentId).then((found) => {
      if (cancelled) return;
      if (!found || found.deleted) {
        setState("missing");
        return;
      }
      const loaded = { ...EMPTY_PLAN, ...found.plan };
      lastSaved.current = loaded;
      dispatch(apartmentOpened({ id: apartmentId, plan: loaded }));
      setState("ready");
    });
    return () => {
      cancelled = true;
    };
  }, [apartmentId, dispatch]);

  // Autosave, debounced; flushes when leaving the editor.
  useEffect(() => {
    if (state !== "ready" || openedId !== apartmentId || plan === lastSaved.current) return;
    const write = () => {
      lastSaved.current = plan;
      void savePlan(apartmentId, plan).then(() => dispatch(saved(Date.now())));
    };
    const id = globalThis.setTimeout(write, SAVE_DELAY_MS);
    return () => {
      globalThis.clearTimeout(id);
      if (lastSaved.current !== plan) write();
    };
  }, [plan, state, openedId, apartmentId, dispatch]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        dispatch(e.shiftKey ? redone() : undone());
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        dispatch(redone());
      } else if (!mod && !e.altKey && ["1", "2", "3"].includes(e.key)) {
        const to = e.key === "1" ? "layout" : e.key === "2" ? "furnish" : "walk";
        if (!path.endsWith(`/${to}`))
          void navigate({ to: `/apartments/$apartmentId/${to}`, params: { apartmentId } });
      }
    };
    globalThis.addEventListener("keydown", onKey);
    return () => globalThis.removeEventListener("keydown", onKey);
  }, [dispatch, navigate, apartmentId, path]);

  return { state: state === "ready" && apartment === undefined ? "loading" : state, apartment };
}
