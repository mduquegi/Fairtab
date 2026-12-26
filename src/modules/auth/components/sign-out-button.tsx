"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "@/modules/auth/client";

export function SignOutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleSignOut() {
    setIsPending(true);
    await signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isPending}
      className="rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-elevated hover:text-ink disabled:opacity-60"
    >
      {isPending ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
