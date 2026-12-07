import type { IkeaModelDto, IkeaProductDto } from "@/api/generated/model";

/** An IKEA product ready to place: measured, with its 3D model downloaded once. */
export interface IkeaReady {
  readonly itemNo: string;
  readonly name: string;
  readonly typeName: string;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly modelPath: string;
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
