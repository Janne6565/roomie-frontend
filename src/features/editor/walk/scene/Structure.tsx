import { useMemo } from "react";
import * as THREE from "three";
import { FLOOR_MATERIALS } from "@/domain/catalogue";
import type { Point } from "@/domain/types";
import type { WalkData } from "../useWalkData";

const WALL = "#F4F1EC";
const floorHex = (id: string) => FLOOR_MATERIALS.find((m) => m.id === id)?.hex ?? "#E3CFAF";

/** Box geometry placement for a segment a→b in plan metres, plan y becoming world z. */
function segmentTransform(a: Point, b: Point) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  return {
    length,
    position: [(a.x + b.x) / 2, (a.y + b.y) / 2] as const,
    rotationY: -Math.atan2(b.y - a.y, b.x - a.x),
  };
}

export function Walls({ data }: { readonly data: WalkData }) {
  return (
    <group>
      {data.pieces.map((p) => {
        const s = segmentTransform(p.a, p.b);
        return (
          <mesh
            key={p.key}
            position={[s.position[0], (p.y0 + p.y1) / 2, s.position[1]]}
            rotation={[0, s.rotationY, 0]}
            castShadow
            receiveShadow
          >
            {/* Slightly longer than the segment so corners close without gaps. */}
            <boxGeometry args={[s.length + p.thickness * 0.98, p.y1 - p.y0, p.thickness]} />
            <meshStandardMaterial color={WALL} roughness={0.92} />
          </mesh>
        );
      })}
      {data.panes.map((p) => {
        const s = segmentTransform(p.a, p.b);
        return (
          <mesh
            key={p.key}
            position={[s.position[0], (p.y0 + p.y1) / 2, s.position[1]]}
            rotation={[0, s.rotationY, 0]}
          >
            <boxGeometry args={[s.length, p.y1 - p.y0, 0.02]} />
            <meshPhysicalMaterial color="#DCEBF2" transparent opacity={0.22} roughness={0.05} metalness={0} />
          </mesh>
        );
      })}
    </group>
  );
}

function shapeOf(polygon: readonly Point[]): THREE.Shape {
  // The floor is drawn in the x/y plane and laid flat with rotation -90° about x, which maps
  // plan y to world -z; flip y here so it lands on +z like everything else.
  return new THREE.Shape(polygon.map((p) => new THREE.Vector2(p.x, -p.y)));
}

export function Floors({
  data,
  ceiling,
  onPick,
}: {
  readonly data: WalkData;
  readonly ceiling: boolean;
  readonly onPick?: (p: Point) => void;
}) {
  const shapes = useMemo(
    () => data.rooms.map((r) => ({ key: r.key, shape: shapeOf(r.polygon), color: floorHex(r.floor) })),
    [data.rooms],
  );
  const box = data.bounds;
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[(box.minX + box.maxX) / 2, -0.02, (box.minY + box.maxY) / 2]}
        receiveShadow
      >
        <planeGeometry args={[box.maxX - box.minX + 40, box.maxY - box.minY + 40]} />
        <meshStandardMaterial color="#DAD5CC" roughness={1} />
      </mesh>
      {shapes.map((s) => (
        // biome-ignore lint/a11y/noStaticElementInteractions: a three.js mesh, not a DOM element
        <mesh
          key={s.key}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.001, 0]}
          receiveShadow
          onDoubleClick={
            onPick
              ? (e) => {
                  e.stopPropagation();
                  onPick({ x: e.point.x, y: e.point.z });
                }
              : undefined
          }
        >
          <shapeGeometry args={[s.shape]} />
          <meshStandardMaterial color={s.color} roughness={0.8} />
        </mesh>
      ))}
      {ceiling &&
        shapes.map((s) => (
          <mesh
            key={`c${s.key}`}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, data.roomHeight, 0]}
            scale={[1, -1, 1]}
          >
            <shapeGeometry args={[s.shape]} />
            <meshStandardMaterial color="#FBFAF7" roughness={1} side={THREE.DoubleSide} />
          </mesh>
        ))}
    </group>
  );
}
