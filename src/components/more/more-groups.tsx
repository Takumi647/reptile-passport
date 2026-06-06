"use client";

import Link from "next/link";
import { FormEvent, useState, useSyncExternalStore } from "react";
import { ArrowLeft, Beef, Database, Dna, HeartPulse, Plus, Settings, Trash2 } from "lucide-react";
import {
  addFeedItem,
  parseFeedItemsSnapshot,
  readFeedItemsSnapshot,
  removeFeedItem,
  subscribeToFeedItems,
} from "@/lib/reptiles/feed-items";
import { moreGroups } from "@/lib/navigation";

const groupIcons = {
  照護工具: HeartPulse,
  繁殖: Dna,
  資料: Database,
  設定: Settings,
} as const;

export function MoreGroups({ backHref = "/animals" }: { backHref?: string } = {}) {
  const feedItemsSnapshot = useSyncExternalStore(subscribeToFeedItems, readFeedItemsSnapshot, () => null);
  const feedItems = parseFeedItemsSnapshot(feedItemsSnapshot);
  const topBackLabel = backHref === "/animals" ? "回到個體" : "返回上一頁";

  return (
    <section className="space-y-5">
      <div>
        <Link
          className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
          href={backHref}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {topBackLabel}
        </Link>
        <p className="text-sm font-medium text-teal-700">工具與設定</p>
        <h1 className="text-2xl font-semibold text-slate-950">更多</h1>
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

      <FeedItemsManager backHref={backHref} feedItems={feedItems} />
    </section>
  );
}

function FeedItemsManager({ backHref, feedItems }: { backHref: string; feedItems: string[] }) {
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    addFeedItem(trimmed);
    setDraft("");
    setMessage(`${trimmed} 已加入餌料選單`);
  }

  function handleDelete(item: string) {
    const confirmed = window.confirm(`刪除餌料 ${item}?`);
    if (!confirmed) return;

    removeFeedItem(item);
    setMessage(`${item} 已從餌料選單移除`);
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm" id="feed-items">
      <Link
        className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
        href={backHref}
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        返回
      </Link>
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950">
        <Beef aria-hidden="true" className="size-5 text-teal-700" />
        餌料選單
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        先在這裡建立常用餌料；餵食紀錄會從這份選單下拉選擇。
      </p>
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={handleSubmit}>
        <label className="min-w-0 flex-1 text-sm font-medium text-slate-700" htmlFor="new-feed-item">
          新增餌料名稱
          <input
            className="mt-1 min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
            id="new-feed-item"
            onChange={(event) => setDraft(event.target.value)}
            placeholder="例：跳跳、微毛乳鼠"
            value={draft}
          />
        </label>
        <button
          className="inline-flex min-h-11 self-end items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white disabled:bg-slate-300"
          disabled={!draft.trim()}
          type="submit"
        >
          <Plus aria-hidden="true" className="size-4" />
          新增餌料
        </button>
      </form>
      <ul className="mt-3 flex flex-wrap gap-2 text-sm">
        {feedItems.map((item) => (
          <li
            className="inline-flex min-h-9 items-center gap-2 rounded-full bg-teal-50 pl-3 pr-1 font-medium text-teal-900"
            key={item}
          >
            <span>{item}</span>
            <button
              aria-label={`刪除餌料 ${item}`}
              className="inline-flex size-7 items-center justify-center rounded-full text-teal-900 transition hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-600"
              onClick={() => handleDelete(item)}
              type="button"
            >
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      {message ? (
        <p className="mt-3 rounded-md bg-teal-50 p-3 text-sm font-medium text-teal-900" role="status">
          {message}
        </p>
      ) : null}
    </section>
  );
}
