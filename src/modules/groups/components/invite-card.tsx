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
    <div className="rounded-2xl border border-border-subtle bg-surface p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
