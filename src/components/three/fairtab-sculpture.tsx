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
    rimColor: "#dfB387",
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
  const isWide = viewport.width >= 7;

  useFrame((state, delta) => {
    const rawScroll = scrollProgressRef.current ?? 0;
    // Inercia fisica suave independiente de los FPS (estilo Lusion / Oryzo)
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
      // En escritorio viaja: Derecha (Acto 1) -> Izquierda (Acto 2) -> Centro (Acto 3)
      const heroX = isWide ? 1.55 : 0;
      const splitX = isWide ? -1.55 : 0;
      const targetX = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(heroX, splitX, splitPhase),
        0,
        balancePhase
      );

      const targetY = isWide
        ? THREE.MathUtils.lerp(0.05, -0.32, balancePhase)
        : THREE.MathUtils.lerp(0.85, 0.25, splitPhase);

      const pointerX = reducedMotion ? 0 : pointerRef.current.x;
      const pointerY = reducedMotion ? 0 : pointerRef.current.y;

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

    // Coreografia individual de las 3 fichas (Monolito -> Division -> Equilibrio)
    tokenRefs.current.forEach((tokenGroup, index) => {
      if (!tokenGroup) return;

      // offsetIndex: +1 (arriba/izq), 0 (centro), -1 (abajo/der)
      const offsetIndex = 1 - index;

      // Estado 1 (Monolito unido): apiladas a 0.25 unidades
      const stackedY = offsetIndex * 0.25;
      // Estado 2 (Division en el espacio): separadas verticalmente y con profundidad Z
      const dividedY = offsetIndex * 0.82;
      const dividedZ = offsetIndex * 0.28;
      // Estado 3 (Equilibrio / Saldo cero): niveladas en Y=0, alineadas lado a lado en X
      const balancedX = -offsetIndex * 1.42;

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

      // Ligero giro en abanico durante la fase de division que vuelve a 0 al equilibrarse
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
        1.45,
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
    <group ref={rootRef}>
      {/* Aro calibrado de precision */}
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
          {/* Losa biselada estilo hardware industrial */}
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

          {/* Insignia circular grabada en la cara superior de cada parte */}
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
