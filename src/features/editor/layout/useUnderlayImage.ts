import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { type Luma, toLuma } from "@/domain/lineTracer";
import { db } from "@/local/db";

/** Largest side the tracer works on; bigger scans are downsampled first. */
const TRACE_MAX_SIDE = 2400;

export interface UnderlayImage {
  readonly url: string | null;
  readonly luma: Luma | null;
  /** Tracer pixels per original image pixel (≤ 1). */
  readonly traceScale: number;
  readonly missing: boolean;
}

/**
 * Object URL and greyscale copy of the apartment's floor plan image, kept on this device only.
 * `trace: false` skips the greyscale copy for views that only draw the image.
 */
export function useUnderlayImage(apartmentId: string | null, { trace = true } = {}): UnderlayImage {
  const record = useLiveQuery(() => (apartmentId ? db.underlays.get(apartmentId) : undefined), [apartmentId]);
  const [state, setState] = useState<UnderlayImage>({ url: null, luma: null, traceScale: 1, missing: false });

  useEffect(() => {
    if (!record) {
      setState({
        url: null,
        luma: null,
        traceScale: 1,
        missing: record === undefined && apartmentId !== null,
      });
      return;
    }
    const url = URL.createObjectURL(record.blob);
    let cancelled = false;
    setState({ url, luma: null, traceScale: 1, missing: false });
    if (!trace)
      return () => {
        URL.revokeObjectURL(url);
      };
    void createImageBitmap(record.blob).then((bitmap) => {
      if (cancelled) return;
      const scale = Math.min(1, TRACE_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
      const width = Math.round(bitmap.width * scale);
      const height = Math.round(bitmap.height * scale);
      const canvas = new OffscreenCanvas(width, height);
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(bitmap, 0, 0, width, height);
      const luma = toLuma(context.getImageData(0, 0, width, height));
      setState({ url, luma, traceScale: scale, missing: false });
    });
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [record, apartmentId, trace]);

  return state;
}
