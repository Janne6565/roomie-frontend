import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { CategoryId } from "@/domain/catalogue";
import type { FloorMaterial } from "@/domain/types";
import { type IkeaImport, useIkeaImport } from "./useIkeaImport";
import { type PolyPizzaImport, usePolyPizzaImport } from "./usePolyPizzaImport";

export type CatalogueTab = "generic" | "ikea" | "polypizza";

/** Furnish state shared by the catalogue, the canvas HUD and the properties panel; not saved. */
export interface FurnishUi {
  readonly tab: CatalogueTab;
  readonly setTab: (tab: CatalogueTab) => void;
  readonly category: CategoryId | "all";
  readonly setCategory: (category: CategoryId | "all") => void;
  readonly query: string;
  readonly setQuery: (query: string) => void;
  readonly collapsed: boolean;
  readonly setCollapsed: (collapsed: boolean) => void;
  readonly snapToWalls: boolean;
  readonly setSnapToWalls: (on: boolean) => void;
  readonly clearance: boolean;
  readonly setClearance: (on: boolean) => void;
  readonly showImage: boolean;
  readonly setShowImage: (on: boolean) => void;
  readonly floor: FloorMaterial;
  readonly setFloor: (floor: FloorMaterial) => void;
  readonly ikea: IkeaImport;
  readonly poly: PolyPizzaImport;
}

const Context = createContext<FurnishUi | null>(null);

export function FurnishUiProvider({ children }: { readonly children: ReactNode }) {
  const [tab, setTab] = useState<FurnishUi["tab"]>("generic");
  const [category, setCategory] = useState<FurnishUi["category"]>("seating");
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [snapToWalls, setSnapToWalls] = useState(true);
  const [clearance, setClearance] = useState(false);
  const [showImage, setShowImage] = useState(false);
  const [floor, setFloor] = useState<FloorMaterial>("oak");
  const ikea = useIkeaImport();
  const poly = usePolyPizzaImport();
  const value = useMemo(
    () => ({
      tab,
      setTab,
      category,
      setCategory,
      query,
      setQuery,
      collapsed,
      setCollapsed,
      snapToWalls,
      setSnapToWalls,
      clearance,
      setClearance,
      showImage,
      setShowImage,
      floor,
      setFloor,
      ikea,
      poly,
    }),
    [tab, category, query, collapsed, snapToWalls, clearance, showImage, floor, ikea, poly],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useFurnishUi(): FurnishUi {
  const value = useContext(Context);
  if (!value) throw new Error("useFurnishUi outside FurnishUiProvider");
  return value;
}
