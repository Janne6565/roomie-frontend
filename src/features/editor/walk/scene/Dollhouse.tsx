import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import type { WalkData } from "../useWalkData";

/** Orbit around the whole flat from above; the target is the middle of the plan. */
export function Dollhouse({ data, resetKey }: { readonly data: WalkData; readonly resetKey: number }) {
  const camera = useThree((s) => s.camera);
  const b = data.bounds;
  const cx = (b.minX + b.maxX) / 2;
  const cz = (b.minY + b.maxY) / 2;
  const span = Math.max(b.maxX - b.minX, b.maxY - b.minY, 6);
  useEffect(() => {
    void resetKey;
    camera.position.set(cx + span * 0.55, span * 0.95, cz + span * 0.85);
    camera.lookAt(cx, 0, cz);
  }, [camera, cx, cz, span, resetKey]);
  return (
    <OrbitControls
      makeDefault
      target={[cx, 0, cz]}
      maxPolarAngle={Math.PI / 2.15}
      minDistance={2}
      maxDistance={span * 3}
      enableDamping
    />
  );
}
