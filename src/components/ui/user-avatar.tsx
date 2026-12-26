type UserAvatarProps = {
  name: string;
  tone?: "accent" | "positive" | "neutral";
  size?: "sm" | "md";
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function UserAvatar({
  name,
  tone = "neutral",
  size = "md",
}: UserAvatarProps) {
  const toneClasses =
    tone === "accent"
      ? "border-accent/45 bg-accent/15 text-accent"
      : tone === "positive"
        ? "border-positive/40 bg-positive/15 text-positive"
        : "border-border-subtle bg-canvas text-ink-muted";

  const sizeClasses =
    size === "sm" ? "h-7 w-7 text-[11px]" : "h-9 w-9 text-xs";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-semibold tracking-tight ${toneClasses} ${sizeClasses}`}
    >
      {getInitials(name)}
    </span>
  );
}
