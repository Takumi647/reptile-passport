import { animalTabs } from "@/lib/navigation";

function sectionIdFromHref(href: string) {
  return href.replace("#", "");
}

export function AnimalTabs({
  activeSection = "passport",
  onSelectSection,
}: {
  activeSection?: string;
  onSelectSection?: (sectionId: string) => void;
}) {
  return (
    <nav
      aria-label="Animal detail sections"
      className="flex gap-2 overflow-x-auto pb-2"
      role="tablist"
    >
      {animalTabs.map((tab) => {
        const sectionId = sectionIdFromHref(tab.href);
        const active = activeSection === sectionId;

        return (
          <a
            aria-controls={sectionId}
            aria-selected={active}
            className={
              active
                ? "inline-flex min-h-11 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
                : "inline-flex min-h-11 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800"
            }
            href={tab.href}
            key={tab.label}
            onClick={(event) => {
              if (!onSelectSection) return;
              event.preventDefault();
              onSelectSection(sectionId);
            }}
            role="tab"
          >
            {tab.label}
          </a>
        );
      })}
    </nav>
  );
}
