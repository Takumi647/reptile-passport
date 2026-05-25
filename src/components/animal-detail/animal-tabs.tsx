import { animalTabs } from "@/lib/navigation";

export function AnimalTabs() {
  return (
    <nav
      aria-label="Animal detail sections"
      className="flex gap-2 overflow-x-auto pb-2"
      role="tablist"
    >
      {animalTabs.map((tab, index) => (
        <a
          aria-selected={index === 0}
          className={
            index === 0
              ? "inline-flex min-h-11 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
              : "inline-flex min-h-11 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800"
          }
          href={tab.href}
          key={tab.label}
          role="tab"
        >
          {tab.label}
        </a>
      ))}
    </nav>
  );
}
