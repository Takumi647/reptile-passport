import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { CalendarDays, ClipboardList, Menu, PawPrint } from "lucide-react";
import { bottomNavItems } from "@/lib/navigation";

const navIcons: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  "/animals": PawPrint,
  "/log": ClipboardList,
  "/calendar": CalendarDays,
  "/more": Menu,
};

export function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-0 right-0 z-20 w-screen max-w-full overflow-x-hidden border-t border-slate-200 bg-white/95 shadow-[0_-6px_20px_rgba(15,23,42,0.08)] backdrop-blur md:hidden"
    >
      <div className="grid w-full grid-cols-4 gap-1 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {bottomNavItems.map((item) => {
          const Icon = navIcons[item.href];

          return (
            <Link
              className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-md text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
              href={item.href}
              key={item.href}
            >
              <Icon aria-hidden="true" className="size-5" strokeWidth={2} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
