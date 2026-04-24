import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface DataMonoProps {
  children: ReactNode;
  className?: string;
  dim?: boolean;
  copyable?: boolean;
  value?: string;
}

export function DataMono({
  children,
  className,
  dim = false,
  copyable = false,
  value,
}: DataMonoProps) {
  const handleCopy = () => {
    const text = value ?? (typeof children === "string" ? children : "");
    if (text) navigator.clipboard.writeText(text).catch(() => null);
  };

  return (
    <span
      className={cn(
        "font-mono text-xs tracking-wider inline-block",
        dim ? "text-muted-foreground" : "text-foreground",
        copyable &&
          "cursor-copy hover:text-primary transition-colors duration-200",
        className,
      )}
      onClick={copyable ? handleCopy : undefined}
      onKeyDown={
        copyable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") handleCopy();
            }
          : undefined
      }
      role={copyable ? "button" : undefined}
      tabIndex={copyable ? 0 : undefined}
      title={copyable ? "Click to copy" : undefined}
    >
      {children}
    </span>
  );
}

interface HashDisplayProps {
  hash: string;
  truncate?: number;
  className?: string;
}

export function HashDisplay({
  hash,
  truncate = 16,
  className,
}: HashDisplayProps) {
  const display = truncate ? `${hash.slice(0, truncate)}…` : hash;
  return (
    <DataMono
      copyable
      value={hash}
      className={cn("text-primary/80 hover:text-primary", className)}
    >
      {display}
    </DataMono>
  );
}

interface TimestampDisplayProps {
  timestamp: number;
  className?: string;
}

export function TimestampDisplay({
  timestamp,
  className,
}: TimestampDisplayProps) {
  const date = new Date(timestamp);
  const iso = date
    .toISOString()
    .replace("T", " ")
    .replace(/\.\d+Z$/, " UTC");
  return (
    <DataMono dim className={className}>
      {iso}
    </DataMono>
  );
}
