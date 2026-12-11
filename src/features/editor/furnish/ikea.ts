import type { IkeaModelDto, IkeaProductDto } from "@/api/generated/model";
import { type Shape, shapeDefaults } from "@/domain/catalogue";
import { shapeForIkea } from "./ikeaShape";

/** An IKEA product ready to place: measured, with its 3D model downloaded once if IKEA gave one. */
export interface IkeaReady {
  readonly itemNo: string;
  readonly name: string;
  readonly typeName: string;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  /** Null when IKEA had no model for us: the item is then drawn as `shape`, or as a box. */
  readonly modelPath: string | null;
  /**
   * Without a model: the procedural stand-in guessed from the product type, null for a box. With
   * one: only "bed" or "mattress", so a mattress can lie on the bed.
   */
  readonly shape: Shape | null;
  readonly elevation: number;
  readonly color: string;
  readonly imageUrl: string | null;
}

const IKEA_COLOUR = "#D8CDBB";

const ready = new Map<string, IkeaReady>();

export const ikeaReady = (itemNo: string) => ready.get(itemNo);

export function rememberIkea(product: IkeaProductDto, model: IkeaModelDto): IkeaReady {
  const cm = (v: number | null | undefined, fallback: number) => (v && v > 0 ? v / 100 : fallback);
  // Only beds and mattresses keep their kind next to a model: a mattress lies down on a bed. Other
  // modelled products stay a plain footprint on the plan, as before.
  const guessed = shapeForIkea(product.typeName, product.measureText);
  const value: IkeaReady = {
    itemNo: product.itemNo,
    name: product.name,
    typeName: product.typeName,
    width: cm(model.widthCm, 1),
    depth: cm(model.depthCm, 0.6),
    height: cm(model.heightCm, 0.8),
    modelPath: model.modelPath,
    shape: guessed === "bed" || guessed === "mattress" ? guessed : null,
    elevation: 0,
    color: IKEA_COLOUR,
    imageUrl: product.imageUrl ?? null,
  };
  ready.set(product.itemNo, value);
  return value;
}

/** The numbers in IKEA's listing text, in metres; `round` when it is a diameter ("Ø45 cm"). */
function measureValues(text: string | null | undefined): { values: number[]; round: boolean } | null {
  const match = text?.trim().match(/^(ø\s*)?([\d.,]+(?:\s*x\s*[\d.,]+)*)\s*(mm|cm|m)$/i);
  if (!match?.[2] || !match[3]) return null;
  const unit = { mm: 0.001, cm: 0.01, m: 1 }[match[3].toLowerCase() as "mm" | "cm" | "m"];
  const values = match[2].split("x").map((v) => Number.parseFloat(v.trim().replace(",", ".")) * unit);
  if (values.some((v) => !Number.isFinite(v) || v <= 0)) return null;
  return { values, round: Boolean(match[1]) };
}

/**
 * Sizes from IKEA's listing text, in metres. Three numbers ("120x42x38 cm") are width, depth and
 * height; with fewer the meaning varies by product (shelf 77x147 is width x height, bed 140x200 is
 * width x length), so only the first is trusted as the width.
 */
export function parseMeasureText(
  text: string | null | undefined,
): Partial<Record<"width" | "depth" | "height", number>> {
  const m = measureValues(text);
  if (!m || m.round) return {};
  const [width, depth, height] = m.values;
  return m.values.length === 3 ? { width, depth, height } : { width };
}

/** Shapes whose two-number listing is width x depth (a 140x200 bed, a 160x230 rug). */
const LYING: ReadonlySet<Shape> = new Set([
  "bed",
  "mattress",
  "rug",
  "roundRug",
  "table",
  "roundTable",
  "desk",
  "counter",
  "bathtub",
  "shower",
  "cornerSofa",
]);
/** Shapes whose two-number listing is width x height (a 77x147 shelf, a 100x201 wardrobe). */
const STANDING: ReadonlySet<Shape> = new Set(["shelf", "wardrobe", "sideboard", "fridge"]);

/**
 * Size of a product without a model. Knowing what it is lets a two-number listing be read the
 * right way round, and fills what IKEA left out from the catalogue piece of the same shape.
 */
export function sizeForShape(
  shape: Shape | null,
  measureText: string | null | undefined,
): Record<"width" | "depth" | "height", number> {
  const d = shape ? shapeDefaults(shape) : undefined;
  const fallback = { width: d?.width ?? 1, depth: d?.depth ?? 0.6, height: d?.height ?? 0.8 };
  const m = measureValues(measureText);
  if (!m) return fallback;
  const [a = fallback.width, b = fallback.depth, c = fallback.height] = m.values;
  if (m.values.length >= 3) return { width: a, depth: b, height: c };
  if (m.round) return { ...fallback, width: a, depth: a, ...(m.values.length === 2 ? { height: b } : {}) };
  if (m.values.length === 2 && shape && LYING.has(shape)) return { ...fallback, width: a, depth: b };
  if (m.values.length === 2 && shape && STANDING.has(shape)) return { ...fallback, width: a, height: b };
  return { ...fallback, width: a };
}

/** Ready to place without a model: drawn as the shape its type suggests, at the listing's size. */
export function rememberIkeaWithoutModel(product: IkeaProductDto): IkeaReady {
  const guessed = shapeForIkea(product.typeName, product.measureText);
  const size = sizeForShape(guessed, product.measureText);
  // A tall cabinet reads as a wardrobe, whatever IKEA calls it.
  const shape = guessed === "sideboard" && size.height > 1.5 ? "wardrobe" : guessed;
  const defaults = shape ? shapeDefaults(shape) : undefined;
  const value: IkeaReady = {
    itemNo: product.itemNo,
    name: product.name,
    typeName: product.typeName,
    ...size,
    modelPath: null,
    shape,
    elevation: defaults?.elevation ?? 0,
    color: defaults?.color ?? IKEA_COLOUR,
    imageUrl: product.imageUrl ?? null,
  };
  ready.set(product.itemNo, value);
  return value;
}

/** Downloads the model once so the browser has it cached for Walk mode; reports progress. */
export async function prefetchModel(
  path: string,
  signal: AbortSignal,
  onProgress: (loaded: number, total: number | null) => void,
): Promise<void> {
  const response = await fetch(path, { signal });
  if (!response.ok || !response.body) throw new Error(`model ${response.status}`);
  const total = Number(response.headers.get("content-length")) || null;
  const reader = response.body.getReader();
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    loaded += value.byteLength;
    onProgress(loaded, total);
  }
}
