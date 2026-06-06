"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ClipboardList, HeartPulse } from "lucide-react";
import { useManagedAnimals } from "@/lib/reptiles/use-managed-animals";
import type { Animal } from "@/lib/reptiles/types";

const filters = [
  { id: "care", label: "照護" },
  { id: "logs", label: "紀錄" },
  { id: "breeding", label: "繁殖" },
] as const;

type CalendarFilter = (typeof filters)[number]["id"];

type CalendarEvent = {
  date: string;
  filter: CalendarFilter;
  title: string;
  detail: string;
};

const staticEvents: CalendarEvent[] = [
  {
    date: "本週",
    filter: "logs",
    title: "體重趨勢回顧",
    detail: "比較最新體重與前幾次紀錄，確認是否需要追蹤。",
  },
  {
    date: "預留",
    filter: "breeding",
    title: "繁殖工作區預留",
    detail: "建立配對後，繁殖提醒會在這裡出現。",
  },
];

function buildCareEvents(animals: Animal[]): CalendarEvent[] {
  return animals.map((animal) =>
    animal.status === "shedding"
      ? {
          date: "明天",
          filter: "care",
          title: `${animal.name} 蛻皮觀察`,
          detail: "確認蛻皮進度、濕度與是否有殘留。",
        }
      : {
          date: "今天",
          filter: "care",
          title: `${animal.name} 餵食確認`,
          detail: "新增下一筆餵食前，先回看食慾與前次結果。",
        },
  );
}

export function CalendarView({ initialAnimals = [] }: { initialAnimals?: Animal[] }) {
  const [activeFilters, setActiveFilters] = useState<CalendarFilter[]>(["care"]);
  const { animals } = useManagedAnimals(initialAnimals);
  const events = useMemo(() => [...buildCareEvents(animals), ...staticEvents], [animals]);
  const visibleEvents = events.filter((event) => activeFilters.includes(event.filter));

  return (
    <section className="space-y-5">
      <div>
        <p className="text-sm font-medium text-teal-700">照護排程</p>
        <h1 className="text-2xl font-semibold text-slate-950">日曆</h1>
        <p className="mt-1 max-w-2xl leading-7 text-slate-600">
          第一版先以照護待辦為主，紀錄與繁殖事件可以疊加進同一個時間視圖。
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => {
          const active = activeFilters.includes(filter.id);
          return (
            <button
              aria-pressed={active}
              className={
                active
                  ? "inline-flex min-h-11 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
                  : "inline-flex min-h-11 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
              }
              key={filter.id}
              onClick={() =>
                setActiveFilters((current) =>
                  active ? current.filter((item) => item !== filter.id) : [...current, filter.id],
                )
              }
              type="button"
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950">
          <CalendarDays aria-hidden="true" className="size-5 text-teal-700" />
          接下來
        </h2>
        <div className="mt-4 grid gap-3">
          {visibleEvents.length > 0 ? (
            visibleEvents.map((event) => (
              <article className="rounded-md border border-slate-200 p-3" key={`${event.filter}-${event.title}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-slate-950">{event.title}</p>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
                    {event.date}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-6 text-slate-600">{event.detail}</p>
              </article>
            ))
          ) : (
            <p className="rounded-md bg-slate-100 p-3 text-sm text-slate-600">
              選擇至少一種篩選，這裡會顯示對應的照護、紀錄或繁殖事件。
            </p>
          )}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <CalendarHint icon={HeartPulse} title="照護優先" text="預設只看照護待辦，避免日曆一打開就被歷史紀錄淹沒。" />
        <CalendarHint icon={ClipboardList} title="疊加紀錄" text="需要回看餵食、體重或蛻皮時，再把紀錄疊進來。" />
      </section>
    </section>
  );
}

function CalendarHint({
  icon: Icon,
  text,
  title,
}: {
  icon: typeof HeartPulse;
  text: string;
  title: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <Icon aria-hidden="true" className="size-5 text-teal-700" />
      <h2 className="mt-3 font-semibold text-slate-950">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}
