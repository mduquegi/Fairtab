"use client";

import { useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type FairtabSculptureProps = {
  scrollProgressRef: React.RefObject<number>;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
};

type TokenConfig = {
  id: string;
  bodyColor: string;
  rimColor: string;
  metalness: number;
  roughness: number;
};

const TOKENS: TokenConfig[] = [
  {
    id: "top-brass",
    bodyColor: "#d4a373",
    rimColor: "#f2ece1",
    metalness: 0.68,
    roughness: 0.28,
  },
  {
    id: "mid-espresso",
    bodyColor: "#26211c",
    rimColor: "#d4a373",
    metalness: 0.45,
    roughness: 0.38,
  },
  {
    id: "bot-bronze",
    bodyColor: "#8c6d53",
    rimColor: "#dfb387",
    metalness: 0.6,
    roughness: 0.32,
  },
];

export function FairtabSculpture({
  scrollProgressRef,
  pointerRef,
  reducedMotion,
}: FairtabSculptureProps) {
  const rootRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const tokenRefs = useRef<(THREE.Group | null)[]>([]);
  const smoothedScroll = useRef(0);

  const { viewport } = useThree();
  const isWide = viewport.width >= 4.8;

  // Escala proporcional en celulares para que las 3 fichas quepan completas con aire lateral
  const targetRootScale = isWide
    ? 1
    : Math.min(0.5, Math.max(0.42, viewport.width * 0.22));

  useFrame((state, delta) => {
    const rawScroll = scrollProgressRef.current ?? 0;
    smoothedScroll.current = THREE.MathUtils.damp(
      smoothedScroll.current,
      rawScroll,
      4.5,
      delta
    );

    const p = smoothedScroll.current;
    const splitPhase = THREE.MathUtils.smoothstep(p, 0.06, 0.52);
    const balancePhase = THREE.MathUtils.smoothstep(p, 0.54, 0.92);

    const root = rootRef.current;
    if (root) {
      const nextScale = THREE.MathUtils.damp(
        root.scale.x,
        targetRootScale,
        5,
        delta
      );
      root.scale.setScalar(nextScale);

      // En escritorio viaja Derecha -> Izquierda -> Centro; en movil permanece centrado
      const heroX = isWide ? 1.55 : 0;
      const splitX = isWide ? -1.55 : 0;
      const targetX = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(heroX, splitX, splitPhase),
        0,
        balancePhase
      );

      // En movil: inicia arriba en su palco libre (+0.76) y baja al centro (+0.08) en las ventanas de scroll
      const targetY = isWide
        ? THREE.MathUtils.lerp(0.05, -0.32, balancePhase)
        : THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(0.76, 0.08, splitPhase),
            0.12,
            balancePhase
          );

      const pointerX = reducedMotion || !isWide ? 0 : pointerRef.current.x;
      const pointerY = reducedMotion || !isWide ? 0 : pointerRef.current.y;

      root.position.x = THREE.MathUtils.damp(
        root.position.x,
        targetX + pointerX * 0.22,
        4,
        delta
      );
      root.position.y = THREE.MathUtils.damp(
        root.position.y,
        targetY + pointerY * 0.16,
        4,
        delta
      );

      const idleFloat = reducedMotion
        ? 0
        : Math.sin(state.clock.elapsedTime * 0.85) * 0.05;

      const baseRotX = THREE.MathUtils.lerp(0.42, 0.26, balancePhase);
      const baseRotY =
        -0.48 + p * Math.PI * 0.85 + pointerX * 0.28 + idleFloat;
      const baseRotZ = THREE.MathUtils.lerp(-0.16, 0, balancePhase);

      root.rotation.x = THREE.MathUtils.damp(
        root.rotation.x,
        baseRotX - pointerY * 0.18,
        4.5,
        delta
      );
      root.rotation.y = THREE.MathUtils.damp(
        root.rotation.y,
        baseRotY,
        4.5,
        delta
      );
      root.rotation.z = THREE.MathUtils.damp(
        root.rotation.z,
        baseRotZ,
        4.5,
        delta
      );
    }

    const balancedSpread = isWide ? 1.42 : 0.98;

    tokenRefs.current.forEach((tokenGroup, index) => {
      if (!tokenGroup) return;

      const offsetIndex = 1 - index;

      const stackedY = offsetIndex * 0.25;
      const dividedY = offsetIndex * (isWide ? 0.82 : 0.72);
      const dividedZ = offsetIndex * 0.28;
      const balancedX = -offsetIndex * balancedSpread;

      const targetTokenX = THREE.MathUtils.lerp(0, balancedX, balancePhase);
      const targetTokenY = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(stackedY, dividedY, splitPhase),
        0,
        balancePhase
      );
      const targetTokenZ = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(0, dividedZ, splitPhase),
        0,
        balancePhase
      );

      tokenGroup.position.x = THREE.MathUtils.damp(
        tokenGroup.position.x,
        targetTokenX,
        5,
        delta
      );
      tokenGroup.position.y = THREE.MathUtils.damp(
        tokenGroup.position.y,
        targetTokenY,
        5,
        delta
      );
      tokenGroup.position.z = THREE.MathUtils.damp(
        tokenGroup.position.z,
        targetTokenZ,
        5,
        delta
      );

      const fanAngle =
        offsetIndex * 0.22 * splitPhase * (1 - balancePhase);
      tokenGroup.rotation.y = THREE.MathUtils.damp(
        tokenGroup.rotation.y,
        fanAngle,
        5,
        delta
      );
    });

    if (ringRef.current) {
      const ringScale = THREE.MathUtils.lerp(
        1,
        isWide ? 1.45 : 1.22,
        splitPhase * (1 - balancePhase * 0.3)
      );
      ringRef.current.scale.setScalar(
        THREE.MathUtils.damp(ringRef.current.scale.x, ringScale, 4, delta)
      );
      if (!reducedMotion) {
        ringRef.current.rotation.z += delta * 0.14;
      }
    }
  });

  return (
    <group ref={rootRef} scale={targetRootScale}>
      <mesh ref={ringRef} rotation={[Math.PI / 2.3, 0.2, 0]}>
        <torusGeometry args={[1.65, 0.012, 16, 96]} />
        <meshStandardMaterial
          color="#d4a373"
          metalness={0.8}
          roughness={0.25}
          transparent
          opacity={0.42}
        />
      </mesh>

      {TOKENS.map((token, index) => (
        <group
          key={token.id}
          ref={(el) => {
            tokenRefs.current[index] = el;
          }}
        >
          <RoundedBox
            args={[1.22, 0.21, 1.22]}
            radius={0.065}
            smoothness={5}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color={token.bodyColor}
              metalness={token.metalness}
              roughness={token.roughness}
              clearcoat={0.22}
              clearcoatRoughness={0.35}
            />
          </RoundedBox>

          <mesh position={[0, 0.108, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.24, 0.275, 48]} />
            <meshStandardMaterial
              color={token.rimColor}
              metalness={0.75}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
