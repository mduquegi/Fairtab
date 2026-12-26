"use client";

import { useRef } from "react";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

function BalanceEmblemMesh() {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const topTileRef = useRef<THREE.Mesh>(null);
  const bottomTileRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();
  const responsiveScale = Math.min(1, Math.max(0.76, viewport.width * 0.36));

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      const targetRotY = t * 0.35 + state.pointer.x * 0.45;
      const targetRotX = 0.38 - state.pointer.y * 0.25;
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        targetRotY,
        4,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        targetRotX,
        4,
        delta
      );
    }

    if (topTileRef.current && bottomTileRef.current) {
      const breath = Math.sin(t * 1.4) * 0.08;
      topTileRef.current.position.y = 0.22 + breath;
      bottomTileRef.current.position.y = -0.22 - breath;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= delta * 0.25;
    }
  });

  return (
    <group ref={groupRef} scale={responsiveScale}>
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.4, 0.25, 0]}>
        <torusGeometry args={[1.18, 0.016, 16, 72]} />
        <meshStandardMaterial
          color="#d4a373"
          metalness={0.8}
          roughness={0.25}
          transparent
          opacity={0.55}
        />
      </mesh>

      <RoundedBox
        ref={topTileRef}
        args={[0.92, 0.18, 0.92]}
        radius={0.055}
        smoothness={4}
        position={[0, 0.22, 0]}
      >
        <meshPhysicalMaterial
          color="#d4a373"
          metalness={0.68}
          roughness={0.28}
          clearcoat={0.25}
        />
      </RoundedBox>

      <RoundedBox
        ref={bottomTileRef}
        args={[0.92, 0.18, 0.92]}
        radius={0.055}
        smoothness={4}
        position={[0, -0.22, 0]}
      >
        <meshPhysicalMaterial
          color="#2a241e"
          metalness={0.48}
          roughness={0.35}
          clearcoat={0.2}
        />
      </RoundedBox>
    </group>
  );
}

export function DashboardMiniScene() {
  return (
    <div className="h-40 w-full sm:h-44" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.15, 3.6], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} color="#f5e9d7" />
        <directionalLight position={[3, 4, 3]} intensity={1.6} color="#fff1dc" />
        <pointLight position={[-3, -1, -2]} intensity={1.8} color="#d4a373" />

        <Environment resolution={128}>
          <Lightformer
            intensity={2.4}
            rotation-x={Math.PI / 2}
            position={[0, 3, -1]}
            scale={[6, 3, 1]}
            color="#fff2df"
          />
          <Lightformer
            intensity={1.6}
            rotation-y={Math.PI / 2}
            position={[-4, 1, 0]}
            scale={[4, 2, 1]}
            color="#d4a373"
          />
        </Environment>

        <BalanceEmblemMesh />
      </Canvas>
    </div>
  );
}
