"use client";

import { useEffect, useRef, useState } from "react";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { FairtabSculpture } from "./fairtab-sculpture";

export function FairtabScene() {
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handleMediaChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", handleMediaChange);

    const updateScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current =
        maxScroll > 0
          ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
          : 0;
    };

    const updatePointer = (event: PointerEvent) => {
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    window.addEventListener("pointermove", updatePointer, { passive: true });

    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      window.removeEventListener("pointermove", updatePointer);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.2, 5.4], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.45} color="#f5e9d7" />

        {/* Key light calida superior-lateral */}
        <directionalLight
          position={[4.5, 6, 4]}
          intensity={1.7}
          color="#fff1dc"
        />

        {/* Rim light ambar de recorte inspirada en Oryzo */}
        <pointLight
          position={[-4, -1.5, -2.5]}
          intensity={2.4}
          color="#d4a373"
          distance={12}
        />

        {/* Estudio de reflejos 100% local (no depende de archivos HDR externos en red) */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 4, -0.3, 0]}>
            <Lightformer
              intensity={2.6}
              rotation-x={Math.PI / 2}
              position={[0, 4, -2]}
              scale={[8, 4, 1]}
              color="#fff2df"
            />
            <Lightformer
              intensity={1.8}
              rotation-y={Math.PI / 2}
              position={[-5, 1, -1]}
              scale={[6, 2, 1]}
              color="#d4a373"
            />
            <Lightformer
              intensity={1.1}
              rotation-y={-Math.PI / 2}
              position={[5, -1, 1]}
              scale={[6, 3, 1]}
              color="#4a3f35"
            />
          </group>
        </Environment>

        <FairtabSculpture
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          reducedMotion={reducedMotion}
        />

        <ContactShadows
          position={[0, -1.55, 0]}
          opacity={0.5}
          scale={8}
          blur={2.4}
          far={4}
          color="#070605"
        />
      </Canvas>
    </div>
  );
}
