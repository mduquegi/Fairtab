"use client";

import dynamic from "next/dynamic";

const FairtabScene = dynamic(
  () => import("./fairtab-scene").then((mod) => mod.FairtabScene),
  { ssr: false }
);

export function FairtabCanvasLoader() {
  return <FairtabScene />;
}
