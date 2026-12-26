"use client";

import { useState } from "react";

export function InviteCard({ inviteCode }: { inviteCode: string }) {
  const [copiedType, setCopiedType] = useState<"code" | "link" | null>(null);

  async function copyCode() {
    await navigator.clipboard.writeText(inviteCode);
    setCopiedType("code");
    setTimeout(() => setCopiedType(null), 2000);
  }

  async function copyLink() {
    const url = `${window.location.origin}/join/${inviteCode}`;
    await navigator.clipboard.writeText(url);
    setCopiedType("link");
    setTimeout(() => setCopiedType(null), 2000);
  }

  return (
    <div className="surface-card relative overflow-hidden rounded-2xl p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-12 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(212,163,115,0.12),transparent_70%)]"
      />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-medium text-ink-muted">
            Invitar compañeros al grupo
          </h2>
          <p className="mt-1 font-mono text-xl font-semibold tracking-wider text-accent">
            {inviteCode}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={copyCode}
            className="rounded-lg border border-border-subtle bg-canvas px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-elevated"
          >
            {copiedType === "code" ? "Código copiado" : "Copiar código"}
          </button>
          <button
            type="button"
            onClick={copyLink}
            className="rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            {copiedType === "link" ? "Enlace copiado" : "Copiar enlace"}
          </button>
        </div>
      </div>
    </div>
  );
}
