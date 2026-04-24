import { Toaster } from "@/components/ui/sonner";
import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function Layout({ children, title, subtitle }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background grid-bg dark flex">
      <Sidebar />

      <div className="flex-1 ml-56 flex flex-col min-h-screen">
        {/* Top bar */}
        {(title || subtitle) && (
          <header className="sticky top-0 z-30 bg-card border-b border-border px-6 py-3">
            <div className="flex items-center gap-3">
              <div className="w-0.5 h-5 bg-primary rounded-full" />
              <div>
                {title && (
                  <h1 className="text-sm font-mono font-semibold text-foreground tracking-wide">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          </header>
        )}

        {/* Main content */}
        <main className="flex-1 overflow-auto scrollbar-thin">{children}</main>
      </div>

      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "font-mono text-xs border-border bg-card",
            title: "text-foreground",
            description: "text-muted-foreground",
          },
        }}
      />
    </div>
  );
}
