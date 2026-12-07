import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { PolyPizzaModelDto } from "@/api/generated/model";
import { type Shape, shapeDefaults } from "@/domain/catalogue";
import type { ItemCredit } from "@/domain/types";
import { shapeForIkea } from "./ikeaShape";

/** A Poly Pizza model ready to place: downloaded once, measured, sized in metres. */
export interface PolyReady {
  readonly id: string;
  readonly title: string;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly modelUrl: string;
  readonly imageUrl: string | null;
  /** Guessed from title and tags: the plan symbol, and where lamps and TVs hang. */
  readonly shape: Shape | null;
  readonly elevation: number;
  readonly credit: ItemCredit;
}

const ready = new Map<string, PolyReady>();

export const polyReady = (id: string) => ready.get(id);

/** What the model is, from its title first and then its tags ("Bed Double", ["bed", "furniture"]). */
export function shapeForPoly(title: string, tags: readonly string[]): Shape | null {
  return shapeForIkea(title) ?? tags.map((tag) => shapeForIkea(tag)).find((s) => s !== null) ?? null;
}

/**
 * Real-world size for a model whose units are anyone's guess. Poly Pizza models come in metres,
 * centimetres or arbitrary units, so only the proportions are trusted: a known kind of furniture
 * gets the catalogue piece's longer side, anything else is taken as metres if that is plausible and
 * otherwise scaled to one metre across. Proportions are always kept.
 */
export function sizeForPoly(
  raw: { readonly x: number; readonly y: number; readonly z: number },
  shape: Shape | null,
): { width: number; depth: number; height: number } {
  const x = Math.max(raw.x, 1e-6);
  const y = Math.max(raw.y, 1e-6);
  const z = Math.max(raw.z, 1e-6);
  const defaults = shape ? shapeDefaults(shape) : undefined;
  const largest = Math.max(x, y, z);
  let scale: number;
  // Longer side to longer side: a bed modelled along its length still gets a bed's length.
  if (defaults) scale = Math.max(defaults.width, defaults.depth) / Math.max(x, z);
  else if (largest >= 0.15 && largest <= 4) scale = 1;
  else scale = 1 / largest;
  const cm = (v: number) => Math.max(0.01, Math.round(v * scale * 100) / 100);
  return { width: cm(x), depth: cm(z), height: cm(y) };
}

let loader: GLTFLoader | null = null;
function gltfLoader(): GLTFLoader {
  if (!loader) {
    const draco = new DRACOLoader();
    draco.setDecoderPath("/draco/");
    loader = new GLTFLoader();
    loader.setDRACOLoader(draco);
  }
  return loader;
}

/** Downloads the model (the browser keeps it for Walk mode) and measures its bounding box. */
async function downloadAndMeasure(
  url: string,
  signal: AbortSignal,
  onProgress: (loaded: number, total: number | null) => void,
): Promise<THREE.Vector3> {
  const response = await fetch(url, { signal });
  if (!response.ok || !response.body) throw new Error(`model ${response.status}`);
  const total = Number(response.headers.get("content-length")) || null;
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress(loaded, total);
  }
  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const gltf = await gltfLoader().parseAsync(bytes.buffer, "");
  return new THREE.Box3().setFromObject(gltf.scene).getSize(new THREE.Vector3());
}

export async function importPolyModel(
  model: PolyPizzaModelDto,
  signal: AbortSignal,
  onProgress: (loaded: number, total: number | null) => void,
): Promise<PolyReady> {
  const box = await downloadAndMeasure(model.modelUrl, signal, onProgress);
  const guessed = shapeForPoly(model.title, model.tags);
  const size = sizeForPoly(box, guessed);
  const value: PolyReady = {
    id: model.id,
    title: model.title,
    ...size,
    modelUrl: model.modelUrl,
    imageUrl: model.thumbnailUrl ?? null,
    shape: guessed,
    elevation: guessed ? (shapeDefaults(guessed)?.elevation ?? 0) : 0,
    credit: { text: model.attribution, creator: model.creator, licence: model.licence, url: model.pageUrl },
  };
  ready.set(model.id, value);
  return value;
}
