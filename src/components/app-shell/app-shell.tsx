import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-slate-50 text-slate-950">
      <main className="mx-auto min-h-dvh w-full max-w-6xl px-4 pb-24 pt-5 md:px-6 md:pb-10">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
