export type NavItem = {
  label: string;
  href: string;
};

export const bottomNavItems: NavItem[] = [
  { label: "Animals", href: "/animals" },
  { label: "Log", href: "/log" },
  { label: "Calendar", href: "/calendar" },
  { label: "More", href: "/more" },
];

export const animalTabs: NavItem[] = [
  { label: "Passport", href: "#passport" },
  { label: "Timeline", href: "#timeline" },
  { label: "Genetics", href: "#genetics" },
  { label: "Breeding", href: "#breeding" },
  { label: "Files", href: "#files" },
];

export const moreGroups = [
  {
    label: "Care Tools",
    items: ["新手 checklist", "拒食觀察", "蛻皮模式", "獸醫摘要"],
  },
  {
    label: "Breeding",
    items: ["Breeding Workspace", "Pairings", "Clutches", "Offspring"],
  },
  {
    label: "Data",
    items: ["Files Library", "Export/Import", "QR/Share"],
  },
  {
    label: "Settings",
    items: ["Profile", "提醒規則", "偏好", "資料安全"],
  },
] as const;
