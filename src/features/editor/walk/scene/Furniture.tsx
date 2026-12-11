import { useGLTF } from "@react-three/drei";
import { Component, type ReactNode, Suspense, useMemo } from "react";
import * as THREE from "three";
import { bedsWithMattress } from "@/domain/beds";
import type { Item } from "@/domain/types";
import { genericParts, type Part } from "../genericParts";

export function Furniture({ items }: { readonly items: readonly Item[] }) {
  const bare = useMemo(() => bedsWithMattress(items), [items]);
  return (
    <group>
      {items.map((item) => (
        <group
          key={item.id}
          position={[item.x, item.elevation, item.y]}
          rotation={[0, (-item.rotation * Math.PI) / 180, 0]}
        >
          {/* Mirroring flips local x (the width); three.js flips face winding for negative scale. */}
          <group scale={[item.mirrored ? -1 : 1, 1, 1]}>
            {item.source !== "generic" && item.modelPath ? (
              <ModelBoundary
                fallback={
                  item.shape ? (
                    <GenericModel item={item} bare={bare.has(item.id)} />
                  ) : (
                    <Placeholder item={item} solid />
                  )
                }
              >
                <Suspense fallback={<Placeholder item={item} />}>
                  <GlbModel item={item} path={item.modelPath} />
                </Suspense>
              </ModelBoundary>
            ) : item.source !== "generic" && !item.shape ? (
              <Placeholder item={item} solid />
            ) : (
              <GenericModel item={item} bare={bare.has(item.id)} />
            )}
          </group>
        </group>
      ))}
    </group>
  );
}

function GenericModel({ item, bare = false }: { readonly item: Item; readonly bare?: boolean }) {
  const parts = useMemo(() => genericParts(item, bare), [item, bare]);
  return (
    <group>
      {parts.map((p, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: parts are rebuilt whole from the item, never reordered
        <PartMesh key={i} part={p} />
      ))}
    </group>
  );
}

function PartMesh({ part }: { readonly part: Part }) {
  if (part.kind === "box") {
    const [x0, x1] = part.x;
    const [y0, y1] = part.y;
    const [z0, z1] = part.z;
    return (
      <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} castShadow={!part.glass} receiveShadow>
        <boxGeometry args={[Math.max(0.002, x1 - x0), Math.max(0.002, y1 - y0), Math.max(0.002, z1 - z0)]} />
        {part.glass ? (
          <meshPhysicalMaterial color={part.color} transparent opacity={0.3} roughness={0.05} />
        ) : (
          <meshStandardMaterial color={part.color} roughness={0.85} />
        )}
      </mesh>
    );
  }
  if (part.kind === "cyl") {
    return (
      <mesh position={[part.x, (part.y[0] + part.y[1]) / 2, part.z]} castShadow receiveShadow>
        <cylinderGeometry args={[part.rTop ?? part.r, part.r, Math.max(0.002, part.y[1] - part.y[0]), 32]} />
        <meshStandardMaterial color={part.color} roughness={0.85} />
      </mesh>
    );
  }
  return (
    <mesh position={[part.x, part.y, part.z]} castShadow>
      <sphereGeometry args={[part.r, 24, 16]} />
      <meshStandardMaterial color={part.color} roughness={0.9} />
    </mesh>
  );
}

/**
 * A downloaded model (IKEA or Poly Pizza), stood on the floor, centred and stretched to the
 * item's size, so resizing in Furnish shows here too. IKEA models come in metres but differ
 * slightly from the listing; Poly Pizza ones come in any unit at all.
 */
function GlbModel({ item, path }: { readonly item: Item; readonly path: string }) {
  const gltf = useGLTF(path, "/draco/");
  const model = useMemo(() => {
    const scene = gltf.scene.clone(true);
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const wrapper = new THREE.Group();
    scene.position.set(-centre.x, -box.min.y, -centre.z);
    wrapper.add(scene);
    wrapper.scale.set(item.width / (size.x || 1), item.height / (size.y || 1), item.depth / (size.z || 1));
    return wrapper;
  }, [gltf, item.width, item.height, item.depth]);
  return <primitive object={model} />;
}

/** A box of the item's size: while a model loads, if it fails, or for IKEA items without model or shape. */
function Placeholder({ item, solid = false }: { readonly item: Item; readonly solid?: boolean }) {
  return (
    <mesh position={[0, item.height / 2, 0]} castShadow={solid} receiveShadow={solid}>
      <boxGeometry args={[item.width, item.height, item.depth]} />
      <meshStandardMaterial color={item.color} transparent={!solid} opacity={solid ? 1 : 0.5} />
    </mesh>
  );
}

class ModelBoundary extends Component<
  { readonly fallback: ReactNode; readonly children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
