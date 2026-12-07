import { de } from "./de";
import { en } from "./en";

/** Maps every leaf to `string` while preserving the nested shape. */
export type DeepStringSchema<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringSchema<T[K]>;
};
export type CommonSchema = DeepStringSchema<typeof en>;

export const defaultNS = "common";
export const resources = { en: { common: en }, de: { common: de } } as const;
export type AppLanguage = keyof typeof resources;
