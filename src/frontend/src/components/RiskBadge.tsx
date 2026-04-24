import type { RiskLevel } from "../types";

interface RiskBadgeProps {
  level: RiskLevel;
  size?: "sm" | "md" | "lg";
  pulse?: boolean;
}

const config: Record<
  RiskLevel,
  { label: string; className: string; dot: string }
> = {
  Low: {
    label: "LOW RISK",
    className:
      "bg-[oklch(0.75_0.22_145/0.12)] border border-[oklch(0.75_0.22_145/0.4)] text-[oklch(0.75_0.22_145)]",
    dot: "bg-[oklch(0.75_0.22_145)]",
  },
  Medium: {
    label: "MEDIUM RISK",
    className:
      "bg-[oklch(0.78_0.18_85/0.12)] border border-[oklch(0.78_0.18_85/0.4)] text-[oklch(0.78_0.18_85)]",
    dot: "bg-[oklch(0.78_0.18_85)]",
  },
  High: {
    label: "HIGH RISK",
    className:
      "bg-[oklch(0.65_0.22_25/0.15)] border border-[oklch(0.65_0.22_25/0.5)] text-[oklch(0.68_0.22_25)]",
    dot: "bg-[oklch(0.68_0.22_25)]",
  },
};

const sizeClass = {
  sm: "text-[10px] px-1.5 py-0.5 gap-1",
  md: "text-xs px-2.5 py-1 gap-1.5",
  lg: "text-sm px-3 py-1.5 gap-2",
};

export function RiskBadge({
  level,
  size = "md",
  pulse = false,
}: RiskBadgeProps) {
  const c = config[level];
  return (
    <span
      className={`inline-flex items-center font-mono font-semibold tracking-widest rounded ${c.className} ${sizeClass[size]}`}
    >
      <span
        className={`rounded-full flex-shrink-0 ${c.dot} ${size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2"} ${pulse && level === "High" ? "animate-pulse-threat" : ""}`}
      />
      {c.label}
    </span>
  );
}
