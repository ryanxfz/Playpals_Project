import React from "react";
import { cn } from "@/lib/utils";
import { Toaster } from "sonner";

interface AppShellProps {
  children: React.ReactNode;
  className?: string;
}

interface AppShellHeaderProps {
  children: React.ReactNode;
  className?: string;
  height?: number | string;
}

interface AppShellMainProps {
  children: React.ReactNode;
  className?: string;
  paddingTop?: number | string;
  paddingBottom?: number | string;
  paddingX?: string;
}

interface AppShellFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function AppShell({ children, className }: AppShellProps) {
  return (
    <div className={cn("min-h-screen flex flex-col", className)}>
      {children}
    </div>
  );
}

export function AppShellHeader({
  children,
  className,
  height,
}: AppShellHeaderProps) {
  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-30 bg-background border-b px-8",
        className
      )}
      style={{ height }}
    >
      {children}
    </header>
  );
}

export function AppShellMain({
  children,
  className,
  paddingTop,
  paddingBottom,
  paddingX = "px-6",
}: AppShellMainProps) {
  return (
    <main
      className={cn("flex-1 overflow-auto", paddingX, className)}
      style={{ paddingTop, paddingBottom }}
    >
      {children}
      <Toaster richColors position="bottom-right" />
    </main>
  );
}

export function AppShellFooter({ children, className }: AppShellFooterProps) {
  return (
    <footer
      className={cn(
        "fixed bottom-0 left-0 right-0 z-30 bg-background border-t",
        className
      )}
    >
      {children}
    </footer>
  );
}
