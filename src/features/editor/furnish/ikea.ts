import type { IkeaModelDto, IkeaProductDto } from "@/api/generated/model";

/** An IKEA product ready to place: measured, with its 3D model downloaded once if IKEA gave one. */
export interface IkeaReady {
  readonly itemNo: string;
  readonly name: string;
  readonly typeName: string;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  /** Null when IKEA had no model for us: the item is then drawn as a box of its listed size. */
  readonly modelPath: string | null;
  readonly imageUrl: string | null;
}

const ready = new Map<string, IkeaReady>();

export const ikeaReady = (itemNo: string) => ready.get(itemNo);

export function rememberIkea(product: IkeaProductDto, model: IkeaModelDto): IkeaReady {
  const cm = (v: number | null | undefined, fallback: number) => (v && v > 0 ? v / 100 : fallback);
  const value: IkeaReady = {
    itemNo: product.itemNo,
    name: product.name,
    typeName: product.typeName,
    width: cm(model.widthCm, 1),
    depth: cm(model.depthCm, 0.6),
    height: cm(model.heightCm, 0.8),
    modelPath: model.modelPath,
    imageUrl: product.imageUrl ?? null,
  };
  ready.set(product.itemNo, value);
  return value;
}

/**
 * Sizes from IKEA's listing text, in metres. Three numbers ("120x42x38 cm") are width, depth and
 * height; with fewer the meaning varies by product (shelf 77x147 is width x height, bed 140x200 is
 * width x length), so only the first is trusted as the width.
 */
export function parseMeasureText(
  text: string | null | undefined,
): Partial<Record<"width" | "depth" | "height", number>> {
  const match = text?.trim().match(/^([\d.,]+(?:\s*x\s*[\d.,]+)*)\s*(mm|cm|m)$/i);
  if (!match?.[1] || !match[2]) return {};
  const unit = { mm: 0.001, cm: 0.01, m: 1 }[match[2].toLowerCase() as "mm" | "cm" | "m"];
  const values = match[1].split("x").map((v) => Number.parseFloat(v.trim().replace(",", ".")) * unit);
  if (values.some((v) => !Number.isFinite(v) || v <= 0)) return {};
  const [width, depth, height] = values;
  return values.length === 3 ? { width, depth, height } : { width };
}

/** Ready to place without a model: the listing's size, or a resizable default. */
export function rememberIkeaWithoutModel(product: IkeaProductDto): IkeaReady {
  const size = parseMeasureText(product.measureText);
  const value: IkeaReady = {
    itemNo: product.itemNo,
    name: product.name,
    typeName: product.typeName,
    width: size.width ?? 1,
    depth: size.depth ?? 0.6,
    height: size.height ?? 0.8,
    modelPath: null,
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
