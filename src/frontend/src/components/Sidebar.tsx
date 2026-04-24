import { cn } from "@/lib/utils";
import { Link, useMatchRoute } from "@tanstack/react-router";
import { Activity, History, ScanLine, ShieldCheck } from "lucide-react";
import { useGetScanLogs } from "../hooks/useBackend";

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  ocid: string;
}

const navItems: NavItem[] = [
  {
    label: "Scan",
    to: "/",
    icon: <ScanLine className="w-4 h-4" />,
    ocid: "nav.scan_link",
  },
  {
    label: "Scan History",
    to: "/logs",
    icon: <History className="w-4 h-4" />,
    ocid: "nav.history_link",
  },
];

export function Sidebar() {
  const matchRoute = useMatchRoute();
  const { data: logs } = useGetScanLogs();
  const logCount = logs?.length ?? 0;

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-56 flex flex-col bg-sidebar border-r border-sidebar-border z-40">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded flex items-center justify-center bg-primary/10 border border-primary/30 scan-glow-sm flex-shrink-0">
          <ShieldCheck className="w-4 h-4 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-mono font-bold text-primary tracking-widest leading-none">
            THREATPIXEL
          </p>
          <p className="text-[10px] font-mono text-muted-foreground tracking-wider mt-0.5">
            AI ∙ v1.0
          </p>
        </div>
      </div>

      {/* Status indicator */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-sidebar-border/50">
        <Activity className="w-3 h-3 text-primary" />
        <span className="text-[10px] font-mono text-primary/70 tracking-widest uppercase">
          Systems Online
        </span>
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary animate-pulse-threat" />
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const isActive = !!matchRoute({
            to: item.to,
            fuzzy: item.to !== "/",
          });
          const isExactHome = item.to === "/" && !!matchRoute({ to: "/" });
          const active = item.to === "/" ? isExactHome : isActive;

          return (
            <Link
              key={item.to}
              to={item.to}
              data-ocid={item.ocid}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded text-sm font-mono tracking-wide transition-smooth",
                active
                  ? "bg-primary/10 text-primary border border-primary/25"
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent border border-transparent",
              )}
            >
              <span
                className={cn(
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {item.icon}
              </span>
              {item.label}
              {item.to === "/logs" && logCount > 0 && (
                <span className="ml-auto text-[10px] font-mono bg-primary/15 text-primary px-1.5 py-0.5 rounded border border-primary/25">
                  {logCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-sidebar-border">
        <p className="text-[9px] font-mono text-muted-foreground/50 tracking-widest uppercase text-center">
          © {new Date().getFullYear()} ·{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              typeof window !== "undefined" ? window.location.hostname : "",
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors duration-200"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </aside>
  );
}
