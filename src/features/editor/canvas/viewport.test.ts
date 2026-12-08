import { describe, expect, it } from "vitest";
import { MAX_ZOOM, pinchView, toPlan, toScreen, wheelZoomFactor } from "./viewport";

const start = { zoom: 60, x: 1, y: 2 };

describe("pinchView", () => {
  it("keeps the plan point under the fingers while spreading them", () => {
    const from = { a: { x: 100, y: 100 }, b: { x: 200, y: 100 } };
    const to = { a: { x: 50, y: 100 }, b: { x: 250, y: 100 } };
    const anchor = toPlan(start, { x: 150, y: 100 });
    const view = pinchView(start, from, to);
    expect(view.zoom).toBeCloseTo(120);
    const screen = toScreen(view, anchor);
    expect(screen.x).toBeCloseTo(150);
    expect(screen.y).toBeCloseTo(100);
  });

  it("pans when both fingers move together", () => {
    const from = { a: { x: 100, y: 100 }, b: { x: 200, y: 100 } };
    const to = { a: { x: 130, y: 140 }, b: { x: 230, y: 140 } };
    const anchor = toPlan(start, { x: 150, y: 100 });
    const view = pinchView(start, from, to);
    expect(view.zoom).toBeCloseTo(60);
    const screen = toScreen(view, anchor);
    expect(screen.x).toBeCloseTo(180);
    expect(screen.y).toBeCloseTo(140);
  });

  it("clamps the zoom", () => {
    const from = { a: { x: 0, y: 0 }, b: { x: 1, y: 0 } };
    const to = { a: { x: 0, y: 0 }, b: { x: 1000, y: 0 } };
    expect(pinchView(start, from, to).zoom).toBe(MAX_ZOOM);
  });
});

describe("wheelZoomFactor", () => {
  it("leaves small trackpad pinch deltas as they were", () => {
    expect(wheelZoomFactor(4)).toBeCloseTo(Math.exp(-0.04));
    expect(wheelZoomFactor(-4)).toBeCloseTo(Math.exp(0.04));
  });

  it("caps one mouse-wheel notch to a gentle step", () => {
    expect(wheelZoomFactor(-100)).toBeCloseTo(Math.exp(0.2));
    expect(wheelZoomFactor(100)).toBeCloseTo(Math.exp(-0.2));
  });

  it("treats line deltas as pixels", () => {
    expect(wheelZoomFactor(-3, 1)).toBeCloseTo(Math.exp(0.2));
    expect(wheelZoomFactor(-0.5, 1)).toBeCloseTo(Math.exp(0.08));
  });
});
