import { Database, Dna, HeartPulse, Settings } from "lucide-react";
import { moreGroups } from "@/lib/navigation";

const groupIcons = {
  "Care Tools": HeartPulse,
  Breeding: Dna,
  Data: Database,
  Settings,
} as const;

export function MoreGroups() {
  return (
    <section className="space-y-5">
      <div>
        <p className="text-sm font-medium text-teal-700">Tools and settings</p>
        <h1 className="text-2xl font-semibold text-slate-950">More</h1>
        <p className="mt-1 max-w-2xl leading-7 text-slate-600">
          低頻但重要的工具集中在這裡，避免主導航被完整繁殖與資料管理流程塞滿。
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {moreGroups.map((group) => {
          const Icon = groupIcons[group.label];
          return (
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm" key={group.label}>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950">
                <Icon aria-hidden="true" className="size-5 text-teal-700" />
                {group.label}
              </h2>
              <ul className="mt-3 grid gap-2 text-sm text-slate-700">
                {group.items.map((item) => (
                  <li
                    className="flex min-h-10 items-center rounded-md border border-slate-200 px-3"
                    key={item}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
