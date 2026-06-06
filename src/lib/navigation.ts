export type NavItem = {
  label: string;
  href: string;
};

export const bottomNavItems: NavItem[] = [
  { label: "個體", href: "/animals" },
  { label: "紀錄", href: "/log" },
  { label: "日曆", href: "/calendar" },
  { label: "更多", href: "/more" },
];

export const animalTabs: NavItem[] = [
  { label: "護照", href: "#passport" },
  { label: "時間軸", href: "#timeline" },
  { label: "基因", href: "#genetics" },
  { label: "繁殖", href: "#breeding" },
  { label: "檔案", href: "#files" },
];

export const moreGroups = [
  {
    label: "照護工具",
    items: ["新手 checklist", "拒食觀察", "蛻皮模式", "獸醫摘要"],
  },
  {
    label: "繁殖",
    items: ["繁殖工作區", "配對", "窩次", "子代"],
  },
  {
    label: "資料",
    items: ["檔案庫", "匯出/匯入", "QR/分享"],
  },
  {
    label: "設定",
    items: ["個體資料", "提醒規則", "偏好", "資料安全"],
  },
] as const;
