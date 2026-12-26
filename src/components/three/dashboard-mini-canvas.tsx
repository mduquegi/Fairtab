"use client";

import dynamic from "next/dynamic";

const DashboardMiniScene = dynamic(
  () => import("./dashboard-mini-scene").then((m) => m.DashboardMiniScene),
  { ssr: false }
);

export function DashboardMiniCanvas() {
  return <DashboardMiniScene />;
}
