import { useLayoutEffect, useRef } from "react";
import type * as THREE from "three";
import type { WalkData } from "../useWalkData";

/** Sun position and colour for an hour between 6 and 21: low and warm at the edges, high at noon. */
export function sunFor(hour: number) {
  const day = Math.max(0, Math.min(1, (hour - 6) / 15));
  const elevation = Math.sin(day * Math.PI) * 1.1 + 0.08;
  const azimuth = Math.PI * (0.15 + day * 0.7);
  const warmth = 1 - Math.sin(day * Math.PI);
  const color = `rgb(255, ${Math.round(244 - warmth * 60)}, ${Math.round(232 - warmth * 110)})`;
  return { elevation, azimuth, intensity: 0.6 + Math.sin(day * Math.PI) * 2.2, color };
}

export function Daylight({ data, hour }: { readonly data: WalkData; readonly hour: number }) {
  const sun = sunFor(hour);
  const b = data.bounds;
  const cx = (b.minX + b.maxX) / 2;
  const cz = (b.minY + b.maxY) / 2;
  const span = Math.max(b.maxX - b.minX, b.maxY - b.minY, 6);
  const r = span * 2;
  const light = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => {
    light.current?.target.position.set(cx, 0, cz);
    light.current?.target.updateMatrixWorld();
  }, [cx, cz]);
  const position: [number, number, number] = [
    cx + Math.cos(sun.azimuth) * Math.cos(sun.elevation) * r,
    Math.sin(sun.elevation) * r,
    cz - Math.sin(sun.azimuth) * Math.cos(sun.elevation) * r,
  ];
  return (
    <>
      <hemisphereLight args={["#F2F0EB", "#C9C2B6", 1.1]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        ref={light}
        position={position}
        intensity={sun.intensity}
        color={sun.color}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-far={r * 3}
      />
    </>
  );
}
