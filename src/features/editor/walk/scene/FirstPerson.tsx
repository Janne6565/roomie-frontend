import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { slide } from "../geometry";
import { EYE, type Player, RADIUS } from "../player";
import type { WalkData } from "../useWalkData";

const WALK = 1.4;
const RUN = 3.0;
const LOOK = 0.0024;
const MAX_PITCH = 1.35;

const KEYS: Record<string, "fwd" | "back" | "left" | "right"> = {
  KeyW: "fwd",
  ArrowUp: "fwd",
  KeyS: "back",
  ArrowDown: "back",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
};

/**
 * WASD or arrows to walk, the mouse or trackpad to look: click to capture the pointer, or simply
 * drag, or scroll with two fingers. The walker slides along walls and furniture instead of
 * passing through them, and walks through doors.
 */
export function FirstPerson({ data, player }: { readonly data: WalkData; readonly player: Player }) {
  const { camera, gl } = useThree();
  const held = useRef(new Set<string>());
  const run = useRef(false);

  useEffect(() => {
    const el = gl.domElement;
    const look = (dx: number, dy: number) => {
      player.yaw -= dx * LOOK;
      player.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, player.pitch - dy * LOOK));
    };
    let dragging = false;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      el.setPointerCapture(e.pointerId);
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (document.pointerLockElement === el || dragging) look(e.movementX, e.movementY);
    };
    const dbl = () => void el.requestPointerLock?.()?.catch?.(() => undefined);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      look(e.deltaX * 0.6, e.deltaY * 0.6);
    };
    const key = (pressed: boolean) => (e: KeyboardEvent) => {
      run.current = e.shiftKey;
      const k = KEYS[e.code];
      if (!k) return;
      if (pressed && (e.target as HTMLElement)?.closest?.("input, textarea")) return;
      e.preventDefault();
      if (pressed) held.current.add(k);
      else held.current.delete(k);
    };
    const keyDown = key(true);
    const keyUp = key(false);
    const blur = () => held.current.clear();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointermove", move);
    el.addEventListener("dblclick", dbl);
    el.addEventListener("wheel", wheel, { passive: false });
    globalThis.addEventListener("keydown", keyDown);
    globalThis.addEventListener("keyup", keyUp);
    globalThis.addEventListener("blur", blur);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("dblclick", dbl);
      el.removeEventListener("wheel", wheel);
      globalThis.removeEventListener("keydown", keyDown);
      globalThis.removeEventListener("keyup", keyUp);
      globalThis.removeEventListener("blur", blur);
      if (document.pointerLockElement === el) document.exitPointerLock();
    };
  }, [gl, player]);

  useFrame((_, dt) => {
    const h = held.current;
    const f = (h.has("fwd") ? 1 : 0) - (h.has("back") ? 1 : 0);
    const s = (h.has("right") ? 1 : 0) - (h.has("left") ? 1 : 0);
    if (f || s) {
      const speed = (run.current ? RUN : WALK) * Math.min(dt, 0.05);
      const len = Math.hypot(f, s);
      // yaw 0 looks along -z (three.js camera default); plan y is world z.
      const sin = Math.sin(player.yaw);
      const cos = Math.cos(player.yaw);
      const dx = ((-sin * f + cos * s) / len) * speed;
      const dz = ((-cos * f - sin * s) / len) * speed;
      const next = slide({ x: player.x, y: player.z }, { x: dx, y: dz }, RADIUS, data.obstacles);
      player.x = next.x;
      player.z = next.y;
    }
    camera.position.set(player.x, EYE, player.z);
    camera.rotation.set(player.pitch, player.yaw, 0, "YXZ");
  });
  return null;
}
