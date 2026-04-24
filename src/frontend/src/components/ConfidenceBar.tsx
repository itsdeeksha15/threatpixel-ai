import { useEffect, useRef, useState } from "react";

interface ConfidenceBarProps {
  value: number; // 0–1
  label?: string;
  showPercent?: boolean;
  animated?: boolean;
  colorOverride?: string;
}

function getBarColor(value: number): string {
  if (value >= 0.75) return "oklch(0.68 0.22 25)";
  if (value >= 0.45) return "oklch(0.78 0.18 85)";
  return "oklch(0.75 0.22 145)";
}

export function ConfidenceBar({
  value,
  label,
  showPercent = true,
  animated = true,
  colorOverride,
}: ConfidenceBarProps) {
  const [displayed, setDisplayed] = useState(animated ? 0 : value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!animated) {
      setDisplayed(value);
      return;
    }
    const start = performance.now();
    const duration = 900;
    const from = 0;
    const to = value;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setDisplayed(from + (to - from) * eased);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value, animated]);

  const color = colorOverride ?? getBarColor(value);
  const pct = Math.round(displayed * 100);

  return (
    <div className="space-y-1">
      {(label || showPercent) && (
        <div className="flex justify-between items-center">
          {label && (
            <span className="text-xs font-mono text-muted-foreground tracking-wide uppercase">
              {label}
            </span>
          )}
          {showPercent && (
            <span
              className="text-xs font-mono font-semibold tabular-nums"
              style={{ color }}
            >
              {pct}%
            </span>
          )}
        </div>
      )}
      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{
            width: `${Math.round(displayed * 100)}%`,
            background: color,
            boxShadow: `0 0 8px ${color}80`,
          }}
        />
      </div>
    </div>
  );
}
