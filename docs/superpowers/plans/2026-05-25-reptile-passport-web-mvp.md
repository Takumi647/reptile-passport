# Reptile Passport Web MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first Passport-First Web/PWA MVP shell for personal reptile keepers, with adaptive Animals home, animal passport pages, logging flow, calendar filters, grouped More, localized empty states, and a tested domain foundation.

**Architecture:** Use a Next.js App Router frontend with small domain modules, fixture-backed repositories for the first vertical slice, and clear interfaces that can be backed by Supabase in a later persistence pass. The UI is mobile-first and adapts to desktop without changing the information architecture.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Vitest, Testing Library, Zod, date-fns, lucide-react, qrcode, Supabase SQL migrations prepared for the next integration stage.

---

## Required Skills During Execution

- `using-superpowers`: check for applicable skills before each new work type.
- `test-driven-development`: write a failing test, verify it fails, implement the minimum, verify it passes.
- `karpathy-guidelines`: keep changes surgical, state assumptions, avoid speculative abstractions.
- `ui-ux-pro-max`: apply navigation, responsive, accessibility, touch target, form, and empty-state rules.
- `verification-before-completion`: before claiming any task or milestone is complete.
- `requesting-code-review`: after the MVP vertical slice is implemented and verified.
- `qa` or Browser plugin: after frontend routes exist, run live UI QA at mobile and desktop widths.
- `find-skills`: only if an execution task reveals a missing specialized capability. Current installed skills cover planning, implementation discipline, TDD, QA, and review.

## Scope Check

This plan implements the approved IA/UX design from `docs/superpowers/specs/2026-05-25-reptile-passport-ia-design.md`.

In this plan:

- Build the application skeleton and IA routes.
- Build fixture-backed UI and domain logic first.
- Prepare Supabase schema and repository interfaces, but keep auth and full remote persistence as a follow-up integration unless the execution agent decides to extend after this plan passes.

Out of scope:

- Full ownership transfer.
- Automatic genetic prediction.
- Voice or AI input.
- Shop batch flows.
- Marketplace, ERP, accounting, payment, and live animal sales.

## File Structure

Create or modify these files:

- `package.json`: scripts and dependencies after scaffold.
- `next.config.ts`: Next.js configuration.
- `tsconfig.json`: TypeScript configuration.
- `eslint.config.mjs`: ESLint configuration.
- `postcss.config.mjs`: Tailwind/PostCSS configuration.
- `vitest.config.ts`: unit/component test configuration.
- `vitest.setup.ts`: Testing Library setup.
- `src/app/layout.tsx`: root layout.
- `src/app/page.tsx`: redirect or render Animals home.
- `src/app/animals/page.tsx`: Animals home route.
- `src/app/animals/[animalId]/page.tsx`: animal detail route.
- `src/app/log/page.tsx`: global Log wizard route.
- `src/app/calendar/page.tsx`: Calendar route.
- `src/app/more/page.tsx`: grouped More route.
- `src/app/share/[shareId]/page.tsx`: public share preview route.
- `src/app/globals.css`: design tokens, base layout, responsive helpers.
- `src/lib/reptiles/types.ts`: shared domain types.
- `src/lib/reptiles/copy.ts`: localized empty-state and unknown-data labels.
- `src/lib/reptiles/record-types.ts`: seven log record definitions.
- `src/lib/reptiles/home-mode.ts`: one/medium/collection mode decision.
- `src/lib/reptiles/fixtures.ts`: demo animals and records.
- `src/lib/reptiles/repository.ts`: repository interface and fixture implementation.
- `src/lib/navigation.ts`: top-level route and tab config.
- `src/components/app-shell/app-shell.tsx`: mobile/desktop navigation shell.
- `src/components/app-shell/bottom-nav.tsx`: mobile bottom nav.
- `src/components/animals/animals-home.tsx`: adaptive Animals home.
- `src/components/animals/animal-card.tsx`: card for 2+ animals.
- `src/components/animals/single-animal-home.tsx`: intentional one-animal home.
- `src/components/animal-detail/animal-detail-page.tsx`: detail page composition.
- `src/components/animal-detail/animal-tabs.tsx`: Passport/Timeline/Genetics/Breeding/Files tabs.
- `src/components/logging/log-wizard.tsx`: two-step logging flow.
- `src/components/calendar/calendar-view.tsx`: calendar filters and event list.
- `src/components/more/more-groups.tsx`: grouped More route.
- `src/components/share/share-preview.tsx`: public preview and scope display.
- `supabase/migrations/202605250001_initial_reptile_passport_schema.sql`: initial schema for future persistence.
- Matching `*.test.ts` and `*.test.tsx` files beside domain modules or under component folders.

## Success Criteria

- `pnpm test` passes.
- `pnpm lint` passes.
- `pnpm build` passes.
- The app has working routes for Animals, Log, Calendar, More, animal detail, and share preview.
- One-animal, two-to-three-animal, and four-or-more-animal Animals modes are tested.
- UI copy never shows raw English `Unknown` as a generic placeholder in the Chinese-facing empty states.
- Log and Timeline have separate responsibilities in code and UI.
- Calendar defaults to Care filter and can include Logs and Breeding.
- Share preview excludes private data by default.

---

### Task 1: Scaffold Next.js App And Test Harness

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `eslint.config.mjs`
- Create: `postcss.config.mjs`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`

- [ ] **Step 1: Create the package manifest**

Create `package.json`:

```json
{
  "name": "reptile-passport",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 2: Install runtime and test dependencies**

Run:

```bash
pnpm add next@latest react@latest react-dom@latest zod date-fns lucide-react qrcode @supabase/supabase-js
pnpm add -D typescript @types/node @types/react @types/react-dom eslint @eslint/eslintrc eslint-config-next vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @tailwindcss/postcss tailwindcss
```

Expected: dependencies are added to `package.json` and `pnpm-lock.yaml` is created.

- [ ] **Step 3: Add TypeScript config**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 4: Add Next, ESLint, and PostCSS config**

Create `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

Create `eslint.config.mjs`:

```js
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [...compat.extends("next/core-web-vitals", "next/typescript")];

export default eslintConfig;
```

Create `postcss.config.mjs`:

```js
const config = {
  plugins: ["@tailwindcss/postcss"],
};

export default config;
```

- [ ] **Step 5: Add Vitest config**

Create `vitest.config.ts`:

```ts
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    passWithNoTests: true,
    setupFiles: ["./vitest.setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 6: Add Testing Library setup**

Create `vitest.setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 7: Add initial app files**

Create `src/app/globals.css`:

```css
@import "tailwindcss";

:root {
  color-scheme: light;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #f8fafc;
  color: #020617;
  font-family: Arial, Helvetica, sans-serif;
}
```

Create `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reptile Passport",
  description: "Passport-first husbandry records for reptiles.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
```

Create `src/app/page.tsx`:

```tsx
export default function HomePage() {
  return <main>Reptile Passport</main>;
}
```

- [ ] **Step 8: Verify baseline**

Run:

```bash
pnpm test
pnpm lint
pnpm build
```

Expected: commands complete successfully. `pnpm test` may pass with no tests because `passWithNoTests` is enabled for the scaffold stage; after Task 2 it must pass with real tests.

- [ ] **Step 9: Commit scaffold**

Run:

```bash
git add package.json pnpm-lock.yaml next.config.ts tsconfig.json eslint.config.mjs postcss.config.mjs vitest.config.ts vitest.setup.ts src
git commit -m "chore: scaffold Reptile Passport web app"
```

---

### Task 2: Domain Types, Record Types, And Localized Empty-State Copy

**Files:**
- Create: `src/lib/reptiles/types.ts`
- Create: `src/lib/reptiles/copy.ts`
- Create: `src/lib/reptiles/record-types.ts`
- Create: `src/lib/reptiles/home-mode.ts`
- Test: `src/lib/reptiles/reptile-domain.test.ts`

- [ ] **Step 1: Write failing domain tests**

Create `src/lib/reptiles/reptile-domain.test.ts`:

```ts
import { describe, expect, test } from "vitest";
import { getAnimalsHomeMode } from "./home-mode";
import { formatGeneticsSummary, formatLineageLabel } from "./copy";
import { recordTypes } from "./record-types";

describe("reptile domain copy and layout decisions", () => {
  test("selects an intentional one-animal home mode", () => {
    expect(getAnimalsHomeMode(1)).toBe("single");
    expect(getAnimalsHomeMode(2)).toBe("comfort");
    expect(getAnimalsHomeMode(3)).toBe("comfort");
    expect(getAnimalsHomeMode(4)).toBe("collection");
  });

  test("uses contextual Chinese copy instead of raw Unknown", () => {
    expect(formatLineageLabel("sire", null)).toBe("父系未記錄");
    expect(formatLineageLabel("dam", null)).toBe("母系未記錄");
    expect(formatGeneticsSummary({ morph: "Normal", genes: [] })).toBe("一般型 / 基因資訊未記錄");
  });

  test("defines the seven version-one record types", () => {
    expect(recordTypes.map((type) => type.id)).toEqual([
      "feeding",
      "weight",
      "length",
      "waste",
      "shed",
      "cleaning",
      "health",
    ]);
  });
});
```

- [ ] **Step 2: Run test and verify RED**

Run:

```bash
pnpm test src/lib/reptiles/reptile-domain.test.ts
```

Expected: FAIL because the domain modules do not exist.

- [ ] **Step 3: Add domain types**

Create `src/lib/reptiles/types.ts`:

```ts
export type AnimalStatus = "active" | "watch" | "shedding" | "retired" | "deceased";

export type Sex = "male" | "female" | "unknown";

export type GeneKind = "visible" | "het" | "possible_het";

export type EvidenceSource =
  | "not_recorded"
  | "seller_reported"
  | "proved_by_breeding"
  | "documented"
  | "inferred";

export type GeneRecord = {
  id: string;
  name: string;
  kind: GeneKind;
  confidence: EvidenceSource;
  evidenceFileIds: string[];
};

export type Animal = {
  id: string;
  name: string;
  species: string;
  morph: string | null;
  sex: Sex;
  status: AnimalStatus;
  photoUrl: string | null;
  acquiredDate: string | null;
  hatchDate: string | null;
  location: string | null;
  sireId: string | null;
  damId: string | null;
  clutchId: string | null;
  genes: GeneRecord[];
};

export type RecordTypeId =
  | "feeding"
  | "weight"
  | "length"
  | "waste"
  | "shed"
  | "cleaning"
  | "health";
```

- [ ] **Step 4: Add localized copy helpers**

Create `src/lib/reptiles/copy.ts`:

```ts
import type { Animal } from "./types";

type LineageRole = "sire" | "dam" | "clutch";

export function formatLineageLabel(role: LineageRole, value: string | null): string {
  if (value) return value;

  if (role === "sire") return "父系未記錄";
  if (role === "dam") return "母系未記錄";
  return "來源窩次未記錄";
}

export function formatGeneticsSummary(input: Pick<Animal, "morph" | "genes">): string {
  const morph = input.morph?.trim();
  if ((!morph || morph.toLowerCase() === "normal") && input.genes.length === 0) {
    return "一般型 / 基因資訊未記錄";
  }

  if (morph && input.genes.length === 0) {
    return `${morph} / het 資訊未記錄`;
  }

  const geneLabels = input.genes.map((gene) => gene.name).join(" · ");
  return morph ? `${morph} / ${geneLabels}` : geneLabels;
}

export function formatSourceLabel(source: string | null): string {
  return source?.trim() ? source : "來源未提供";
}
```

- [ ] **Step 5: Add record type definitions**

Create `src/lib/reptiles/record-types.ts`:

```ts
import type { RecordTypeId } from "./types";

export type RecordTypeDefinition = {
  id: RecordTypeId;
  label: string;
  description: string;
};

export const recordTypes: RecordTypeDefinition[] = [
  { id: "feeding", label: "餵食", description: "餌料、份量、結果與備註" },
  { id: "weight", label: "體重", description: "重量、測量狀態與備註" },
  { id: "length", label: "體長", description: "體長、測量方式與備註" },
  { id: "waste", label: "排泄", description: "糞便、尿酸、狀態與照片" },
  { id: "shed", label: "蛻皮", description: "蛻皮日期、完整度與照片" },
  { id: "cleaning", label: "清潔/換水", description: "換水、局部清潔或大清" },
  { id: "health", label: "健康觀察", description: "異常、嚴重度、照片與追蹤" },
];
```

- [ ] **Step 6: Add home mode decision**

Create `src/lib/reptiles/home-mode.ts`:

```ts
export type AnimalsHomeMode = "single" | "comfort" | "collection";

export function getAnimalsHomeMode(count: number): AnimalsHomeMode {
  if (count <= 1) return "single";
  if (count <= 3) return "comfort";
  return "collection";
}
```

- [ ] **Step 7: Run test and verify GREEN**

Run:

```bash
pnpm test src/lib/reptiles/reptile-domain.test.ts
```

Expected: PASS.

- [ ] **Step 8: Commit domain foundation**

Run:

```bash
git add src/lib/reptiles
git commit -m "feat: add reptile domain foundation"
```

---

### Task 3: Fixture Repository And Navigation Configuration

**Files:**
- Create: `src/lib/reptiles/fixtures.ts`
- Create: `src/lib/reptiles/repository.ts`
- Create: `src/lib/navigation.ts`
- Test: `src/lib/reptiles/repository.test.ts`
- Test: `src/lib/navigation.test.ts`

- [ ] **Step 1: Write failing repository and navigation tests**

Create `src/lib/reptiles/repository.test.ts`:

```ts
import { describe, expect, test } from "vitest";
import { fixtureRepository } from "./repository";

describe("fixtureRepository", () => {
  test("returns animals and can find one animal by id", async () => {
    const animals = await fixtureRepository.listAnimals();
    expect(animals.length).toBeGreaterThan(0);

    const animal = await fixtureRepository.getAnimal(animals[0].id);
    expect(animal?.id).toBe(animals[0].id);
  });
});
```

Create `src/lib/navigation.test.ts`:

```ts
import { describe, expect, test } from "vitest";
import { animalTabs, bottomNavItems, moreGroups } from "./navigation";

describe("navigation config", () => {
  test("uses the approved four-item bottom navigation", () => {
    expect(bottomNavItems.map((item) => item.label)).toEqual(["Animals", "Log", "Calendar", "More"]);
  });

  test("uses the approved animal tab order", () => {
    expect(animalTabs.map((tab) => tab.label)).toEqual(["Passport", "Timeline", "Genetics", "Breeding", "Files"]);
  });

  test("keeps More grouped instead of flat", () => {
    expect(moreGroups.map((group) => group.label)).toEqual(["Care Tools", "Breeding", "Data", "Settings"]);
  });
});
```

- [ ] **Step 2: Run tests and verify RED**

Run:

```bash
pnpm test src/lib/reptiles/repository.test.ts src/lib/navigation.test.ts
```

Expected: FAIL because repository and navigation modules do not exist.

- [ ] **Step 3: Add fixture data**

Create `src/lib/reptiles/fixtures.ts`:

```ts
import type { Animal } from "./types";

export const fixtureAnimals: Animal[] = [
  {
    id: "mochi",
    name: "Mochi",
    species: "Ball Python",
    morph: "Normal",
    sex: "unknown",
    status: "active",
    photoUrl: null,
    acquiredDate: "2026-05-01",
    hatchDate: null,
    location: "Rack A1",
    sireId: null,
    damId: null,
    clutchId: null,
    genes: [],
  },
  {
    id: "nori",
    name: "Nori",
    species: "Corn Snake",
    morph: "Amelanistic",
    sex: "female",
    status: "shedding",
    photoUrl: null,
    acquiredDate: "2026-04-12",
    hatchDate: "2025-09-18",
    location: "Rack A2",
    sireId: null,
    damId: null,
    clutchId: "clutch-2025-a",
    genes: [
      {
        id: "amel",
        name: "Amel",
        kind: "visible",
        confidence: "documented",
        evidenceFileIds: [],
      },
    ],
  },
];
```

- [ ] **Step 4: Add repository interface**

Create `src/lib/reptiles/repository.ts`:

```ts
import { fixtureAnimals } from "./fixtures";
import type { Animal } from "./types";

export type ReptileRepository = {
  listAnimals(): Promise<Animal[]>;
  getAnimal(id: string): Promise<Animal | null>;
};

export const fixtureRepository: ReptileRepository = {
  async listAnimals() {
    return fixtureAnimals;
  },
  async getAnimal(id: string) {
    return fixtureAnimals.find((animal) => animal.id === id) ?? null;
  },
};
```

- [ ] **Step 5: Add navigation config**

Create `src/lib/navigation.ts`:

```ts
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
```

- [ ] **Step 6: Run tests and verify GREEN**

Run:

```bash
pnpm test src/lib/reptiles/repository.test.ts src/lib/navigation.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit fixtures and navigation**

Run:

```bash
git add src/lib/reptiles src/lib/navigation.ts
git commit -m "feat: add fixture repository and navigation config"
```

---

### Task 4: App Shell And Routes

**Files:**
- Create: `src/components/app-shell/app-shell.tsx`
- Create: `src/components/app-shell/bottom-nav.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Create: `src/app/animals/page.tsx`
- Create: `src/app/log/page.tsx`
- Create: `src/app/calendar/page.tsx`
- Create: `src/app/more/page.tsx`
- Test: `src/components/app-shell/bottom-nav.test.tsx`

- [ ] **Step 1: Write failing bottom navigation test**

Create `src/components/app-shell/bottom-nav.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { BottomNav } from "./bottom-nav";

describe("BottomNav", () => {
  test("renders four top-level destinations with labels", () => {
    render(<BottomNav />);

    expect(screen.getByRole("link", { name: "Animals" })).toHaveAttribute("href", "/animals");
    expect(screen.getByRole("link", { name: "Log" })).toHaveAttribute("href", "/log");
    expect(screen.getByRole("link", { name: "Calendar" })).toHaveAttribute("href", "/calendar");
    expect(screen.getByRole("link", { name: "More" })).toHaveAttribute("href", "/more");
  });
});
```

- [ ] **Step 2: Run test and verify RED**

Run:

```bash
pnpm test src/components/app-shell/bottom-nav.test.tsx
```

Expected: FAIL because `BottomNav` does not exist.

- [ ] **Step 3: Implement BottomNav**

Create `src/components/app-shell/bottom-nav.tsx`:

```tsx
import Link from "next/link";
import { bottomNavItems } from "@/lib/navigation";

export function BottomNav() {
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-20 border-t bg-white/95 backdrop-blur md:hidden">
      <div className="grid grid-cols-4 gap-1 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {bottomNavItems.map((item) => (
          <Link
            className="flex min-h-11 items-center justify-center rounded-md text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
```

- [ ] **Step 4: Implement AppShell**

Create `src/components/app-shell/app-shell.tsx`:

```tsx
import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950">
      <main className="mx-auto min-h-dvh w-full max-w-6xl px-4 pb-24 pt-5 md:px-6 md:pb-10">{children}</main>
      <BottomNav />
    </div>
  );
}
```

- [ ] **Step 5: Wire root layout**

Modify `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppShell } from "@/components/app-shell/app-shell";

export const metadata: Metadata = {
  title: "Reptile Passport",
  description: "Passport-first husbandry records for reptiles.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
```

- [ ] **Step 6: Add placeholder routes**

Create `src/app/page.tsx`:

```tsx
import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/animals");
}
```

Create `src/app/log/page.tsx`:

```tsx
export default function LogPage() {
  return <h1 className="text-2xl font-semibold">Log</h1>;
}
```

Create `src/app/calendar/page.tsx`:

```tsx
export default function CalendarPage() {
  return <h1 className="text-2xl font-semibold">Calendar</h1>;
}
```

Create `src/app/more/page.tsx`:

```tsx
export default function MorePage() {
  return <h1 className="text-2xl font-semibold">More</h1>;
}
```

- [ ] **Step 7: Run test and build**

Run:

```bash
pnpm test src/components/app-shell/bottom-nav.test.tsx
pnpm build
```

Expected: PASS.

- [ ] **Step 8: Commit app shell**

Run:

```bash
git add src/app src/components/app-shell
git commit -m "feat: add app shell and primary routes"
```

---

### Task 5: Adaptive Animals Home

**Files:**
- Create: `src/components/animals/animals-home.tsx`
- Create: `src/components/animals/animal-card.tsx`
- Create: `src/components/animals/single-animal-home.tsx`
- Modify: `src/app/animals/page.tsx`
- Test: `src/components/animals/animals-home.test.tsx`

- [ ] **Step 1: Write failing Animals home tests**

Create `src/components/animals/animals-home.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import type { Animal } from "@/lib/reptiles/types";
import { AnimalsHome } from "./animals-home";

const baseAnimal: Animal = {
  id: "mochi",
  name: "Mochi",
  species: "Ball Python",
  morph: "Normal",
  sex: "unknown",
  status: "active",
  photoUrl: null,
  acquiredDate: null,
  hatchDate: null,
  location: null,
  sireId: null,
  damId: null,
  clutchId: null,
  genes: [],
};

describe("AnimalsHome", () => {
  test("renders one-animal mode as a passport home", () => {
    render(<AnimalsHome animals={[baseAnimal]} />);

    expect(screen.getByRole("heading", { name: "Mochi" })).toBeInTheDocument();
    expect(screen.getByText("一般型 / 基因資訊未記錄")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Passport" })).toHaveAttribute("href", "/animals/mochi");
  });

  test("renders collection cards with a single quick log action per animal", () => {
    const animals = Array.from({ length: 4 }, (_, index) => ({
      ...baseAnimal,
      id: `animal-${index}`,
      name: `Animal ${index}`,
    }));

    render(<AnimalsHome animals={animals} />);

    expect(screen.getAllByRole("link", { name: /Open Animal/ })).toHaveLength(4);
    expect(screen.getAllByRole("link", { name: /Log for Animal/ })).toHaveLength(4);
  });
});
```

- [ ] **Step 2: Run test and verify RED**

Run:

```bash
pnpm test src/components/animals/animals-home.test.tsx
```

Expected: FAIL because components do not exist.

- [ ] **Step 3: Implement AnimalCard**

Create `src/components/animals/animal-card.tsx`:

```tsx
import Link from "next/link";
import type { Animal } from "@/lib/reptiles/types";
import { formatGeneticsSummary } from "@/lib/reptiles/copy";

export function AnimalCard({ animal }: { animal: Animal }) {
  return (
    <article className="rounded-lg border bg-white p-3 shadow-sm">
      <Link aria-label={`Open ${animal.name}`} className="block focus:outline-none focus:ring-2 focus:ring-slate-900" href={`/animals/${animal.id}`}>
        <div className="mb-3 aspect-[4/3] rounded-md bg-slate-100" />
        <h2 className="text-lg font-semibold">{animal.name}</h2>
        <p className="text-sm text-slate-600">{animal.species}</p>
        <p className="mt-1 text-sm text-slate-700">{formatGeneticsSummary(animal)}</p>
      </Link>
      <Link
        aria-label={`Log for ${animal.name}`}
        className="mt-3 inline-flex min-h-11 items-center rounded-md bg-slate-900 px-3 text-sm font-medium text-white"
        href={`/log?animalId=${animal.id}`}
      >
        + Log
      </Link>
    </article>
  );
}
```

- [ ] **Step 4: Implement SingleAnimalHome**

Create `src/components/animals/single-animal-home.tsx`:

```tsx
import Link from "next/link";
import type { Animal } from "@/lib/reptiles/types";
import { formatGeneticsSummary } from "@/lib/reptiles/copy";

export function SingleAnimalHome({ animal }: { animal: Animal }) {
  return (
    <section className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="mb-4 aspect-[16/10] rounded-lg bg-slate-100" />
      <p className="text-sm font-medium text-slate-500">{animal.species}</p>
      <h1 className="text-3xl font-semibold">{animal.name}</h1>
      <p className="mt-2 text-slate-700">{formatGeneticsSummary(animal)}</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-md bg-slate-100 p-3 text-sm">餵食摘要</div>
        <div className="rounded-md bg-slate-100 p-3 text-sm">體重摘要</div>
        <div className="rounded-md bg-slate-100 p-3 text-sm">健康觀察</div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link className="inline-flex min-h-11 items-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white" href={`/log?animalId=${animal.id}`}>
          + Log
        </Link>
        <Link className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium" href={`/animals/${animal.id}`}>
          View Passport
        </Link>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Implement AnimalsHome**

Create `src/components/animals/animals-home.tsx`:

```tsx
import { getAnimalsHomeMode } from "@/lib/reptiles/home-mode";
import type { Animal } from "@/lib/reptiles/types";
import { AnimalCard } from "./animal-card";
import { SingleAnimalHome } from "./single-animal-home";

export function AnimalsHome({ animals }: { animals: Animal[] }) {
  const mode = getAnimalsHomeMode(animals.length);

  if (animals.length === 0) {
    return (
      <section className="rounded-xl border bg-white p-6">
        <h1 className="text-2xl font-semibold">建立第一份個體護照</h1>
        <p className="mt-2 text-slate-600">新增你的第一隻蛇或爬蟲，開始累積照護紀錄。</p>
      </section>
    );
  }

  if (mode === "single") {
    return <SingleAnimalHome animal={animals[0]} />;
  }

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Animals</h1>
      </div>
      <div className={mode === "comfort" ? "grid gap-4 sm:grid-cols-2" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
        {animals.map((animal) => (
          <AnimalCard animal={animal} key={animal.id} />
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Wire Animals route**

Create or modify `src/app/animals/page.tsx`:

```tsx
import { AnimalsHome } from "@/components/animals/animals-home";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function AnimalsPage() {
  const animals = await fixtureRepository.listAnimals();
  return <AnimalsHome animals={animals} />;
}
```

- [ ] **Step 7: Run test and verify GREEN**

Run:

```bash
pnpm test src/components/animals/animals-home.test.tsx
pnpm build
```

Expected: PASS.

- [ ] **Step 8: Commit Animals home**

Run:

```bash
git add src/app/animals src/components/animals
git commit -m "feat: add adaptive Animals home"
```

---

### Task 6: Animal Detail Page Tabs

**Files:**
- Create: `src/components/animal-detail/animal-tabs.tsx`
- Create: `src/components/animal-detail/animal-detail-page.tsx`
- Create: `src/app/animals/[animalId]/page.tsx`
- Test: `src/components/animal-detail/animal-detail-page.test.tsx`

- [ ] **Step 1: Write failing detail page test**

Create `src/components/animal-detail/animal-detail-page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { AnimalDetailPage } from "./animal-detail-page";

describe("AnimalDetailPage", () => {
  test("renders the approved tab order and neutral unknown copy", () => {
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Passport",
      "Timeline",
      "Genetics",
      "Breeding",
      "Files",
    ]);
    expect(screen.getByText("父系未記錄")).toBeInTheDocument();
    expect(screen.getByText("母系未記錄")).toBeInTheDocument();
    expect(screen.queryByText("Unknown")).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test and verify RED**

Run:

```bash
pnpm test src/components/animal-detail/animal-detail-page.test.tsx
```

Expected: FAIL because detail components do not exist.

- [ ] **Step 3: Implement tabs**

Create `src/components/animal-detail/animal-tabs.tsx`:

```tsx
import { animalTabs } from "@/lib/navigation";

export function AnimalTabs() {
  return (
    <div aria-label="Animal detail sections" className="flex gap-2 overflow-x-auto pb-2" role="tablist">
      {animalTabs.map((tab, index) => (
        <button
          aria-selected={index === 0}
          className={index === 0 ? "min-h-11 rounded-md bg-slate-900 px-3 text-sm font-medium text-white" : "min-h-11 rounded-md border px-3 text-sm font-medium"}
          key={tab.label}
          role="tab"
          type="button"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Implement animal detail composition**

Create `src/components/animal-detail/animal-detail-page.tsx`:

```tsx
import Link from "next/link";
import { formatGeneticsSummary, formatLineageLabel } from "@/lib/reptiles/copy";
import type { Animal } from "@/lib/reptiles/types";
import { AnimalTabs } from "./animal-tabs";

export function AnimalDetailPage({ animal }: { animal: Animal }) {
  return (
    <article className="space-y-4">
      <section className="rounded-xl border bg-white p-4">
        <div className="aspect-[16/9] rounded-lg bg-slate-100" />
        <p className="mt-4 text-sm font-medium text-slate-500">{animal.species}</p>
        <h1 className="text-3xl font-semibold">{animal.name}</h1>
        <p className="mt-2 text-slate-700">{formatGeneticsSummary(animal)}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link className="inline-flex min-h-11 items-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white" href={`/log?animalId=${animal.id}`}>
            + Log
          </Link>
          <button className="min-h-11 rounded-md border px-4 text-sm font-medium" type="button">
            + Photo
          </button>
          <button className="min-h-11 rounded-md border px-4 text-sm font-medium" type="button">
            Share
          </button>
        </div>
      </section>

      <AnimalTabs />

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Passport</h2>
          <p className="mt-2 text-sm text-slate-600">位置：{animal.location ?? "位置未記錄"}</p>
          <p className="mt-1 text-sm text-slate-600">父系：{formatLineageLabel("sire", animal.sireId)}</p>
          <p className="mt-1 text-sm text-slate-600">母系：{formatLineageLabel("dam", animal.damId)}</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Timeline</h2>
          <p className="mt-2 text-sm text-slate-600">最近紀錄會顯示在這裡。</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Genetics</h2>
          <p className="mt-2 text-sm text-slate-600">{formatGeneticsSummary(animal)}</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Breeding</h2>
          <p className="mt-2 text-sm text-slate-600">配對、窩次與後代關聯會顯示在這裡。</p>
        </div>
        <div className="rounded-lg border bg-white p-4 md:col-span-2">
          <h2 className="font-semibold">Files</h2>
          <p className="mt-2 text-sm text-slate-600">照片、證明與附件可以掛回紀錄或基因證據。</p>
        </div>
      </section>
    </article>
  );
}
```

- [ ] **Step 5: Wire animal detail route**

Create `src/app/animals/[animalId]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { AnimalDetailPage } from "@/components/animal-detail/animal-detail-page";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function AnimalPage({ params }: { params: Promise<{ animalId: string }> }) {
  const { animalId } = await params;
  const animal = await fixtureRepository.getAnimal(animalId);

  if (!animal) notFound();

  return <AnimalDetailPage animal={animal} />;
}
```

- [ ] **Step 6: Run test and verify GREEN**

Run:

```bash
pnpm test src/components/animal-detail/animal-detail-page.test.tsx
pnpm build
```

Expected: PASS.

- [ ] **Step 7: Commit animal detail page**

Run:

```bash
git add src/app/animals/[animalId] src/components/animal-detail
git commit -m "feat: add animal passport detail page"
```

---

### Task 7: Log Wizard

**Files:**
- Create: `src/components/logging/log-wizard.tsx`
- Modify: `src/app/log/page.tsx`
- Test: `src/components/logging/log-wizard.test.tsx`

- [ ] **Step 1: Write failing Log wizard test**

Create `src/components/logging/log-wizard.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { LogWizard } from "./log-wizard";

describe("LogWizard", () => {
  test("shows all seven record types and recent animals", () => {
    render(<LogWizard animals={fixtureAnimals} />);

    for (const label of ["餵食", "體重", "體長", "排泄", "蛻皮", "清潔/換水", "健康觀察"]) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }

    expect(screen.getByRole("button", { name: "Mochi" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test and verify RED**

Run:

```bash
pnpm test src/components/logging/log-wizard.test.tsx
```

Expected: FAIL because `LogWizard` does not exist.

- [ ] **Step 3: Implement LogWizard Step 1**

Create `src/components/logging/log-wizard.tsx`:

```tsx
"use client";

import { useState } from "react";
import { recordTypes } from "@/lib/reptiles/record-types";
import type { Animal, RecordTypeId } from "@/lib/reptiles/types";

export function LogWizard({ animals, preselectedAnimalId }: { animals: Animal[]; preselectedAnimalId?: string }) {
  const [animalId, setAnimalId] = useState(preselectedAnimalId ?? "");
  const [recordType, setRecordType] = useState<RecordTypeId | "">("");

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">新增紀錄</h1>
        <p className="mt-1 text-slate-600">先選個體與紀錄類型，再填寫細節。</p>
      </div>

      <div className="rounded-xl border bg-white p-4">
        <h2 className="font-semibold">選擇個體</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {animals.map((animal) => (
            <button
              className={animalId === animal.id ? "min-h-11 rounded-md bg-slate-900 px-4 text-sm font-medium text-white" : "min-h-11 rounded-md border px-4 text-sm font-medium"}
              key={animal.id}
              onClick={() => setAnimalId(animal.id)}
              type="button"
            >
              {animal.name}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border bg-white p-4">
        <h2 className="font-semibold">選擇紀錄類型</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {recordTypes.map((type) => (
            <button
              className={recordType === type.id ? "rounded-md bg-slate-900 p-3 text-left text-white" : "rounded-md border p-3 text-left"}
              key={type.id}
              onClick={() => setRecordType(type.id)}
              type="button"
            >
              <span className="block font-medium">{type.label}</span>
              <span className="block text-sm opacity-80">{type.description}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Wire Log route**

Modify `src/app/log/page.tsx`:

```tsx
import { LogWizard } from "@/components/logging/log-wizard";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function LogPage({ searchParams }: { searchParams: Promise<{ animalId?: string }> }) {
  const [{ animalId }, animals] = await Promise.all([searchParams, fixtureRepository.listAnimals()]);

  return <LogWizard animals={animals} preselectedAnimalId={animalId} />;
}
```

- [ ] **Step 5: Run test and verify GREEN**

Run:

```bash
pnpm test src/components/logging/log-wizard.test.tsx
pnpm build
```

Expected: PASS.

- [ ] **Step 6: Commit Log wizard**

Run:

```bash
git add src/app/log src/components/logging
git commit -m "feat: add log wizard entry flow"
```

---

### Task 8: Calendar And More Pages

**Files:**
- Create: `src/components/calendar/calendar-view.tsx`
- Create: `src/components/more/more-groups.tsx`
- Modify: `src/app/calendar/page.tsx`
- Modify: `src/app/more/page.tsx`
- Test: `src/components/calendar/calendar-view.test.tsx`
- Test: `src/components/more/more-groups.test.tsx`

- [ ] **Step 1: Write failing Calendar and More tests**

Create `src/components/calendar/calendar-view.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { CalendarView } from "./calendar-view";

describe("CalendarView", () => {
  test("defaults to Care and exposes Logs and Breeding filters", () => {
    render(<CalendarView />);

    expect(screen.getByRole("button", { name: "Care" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Logs" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Breeding" })).toBeInTheDocument();
  });
});
```

Create `src/components/more/more-groups.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { MoreGroups } from "./more-groups";

describe("MoreGroups", () => {
  test("renders the four approved groups", () => {
    render(<MoreGroups />);

    for (const label of ["Care Tools", "Breeding", "Data", "Settings"]) {
      expect(screen.getByRole("heading", { name: label })).toBeInTheDocument();
    }
  });
});
```

- [ ] **Step 2: Run tests and verify RED**

Run:

```bash
pnpm test src/components/calendar/calendar-view.test.tsx src/components/more/more-groups.test.tsx
```

Expected: FAIL because components do not exist.

- [ ] **Step 3: Implement CalendarView**

Create `src/components/calendar/calendar-view.tsx`:

```tsx
"use client";

import { useState } from "react";

const filters = ["Care", "Logs", "Breeding"] as const;

export function CalendarView() {
  const [activeFilters, setActiveFilters] = useState<string[]>(["Care"]);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Calendar</h1>
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => {
          const active = activeFilters.includes(filter);
          return (
            <button
              aria-pressed={active}
              className={active ? "min-h-11 rounded-md bg-slate-900 px-4 text-sm font-medium text-white" : "min-h-11 rounded-md border px-4 text-sm font-medium"}
              key={filter}
              onClick={() => setActiveFilters((current) => (active ? current.filter((item) => item !== filter) : [...current, filter]))}
              type="button"
            >
              {filter}
            </button>
          );
        })}
      </div>
      <div className="rounded-xl border bg-white p-4">
        <h2 className="font-semibold">Upcoming</h2>
        <p className="mt-2 text-slate-600">Care reminders are shown by default. Logs and breeding events can be layered in.</p>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Implement MoreGroups**

Create `src/components/more/more-groups.tsx`:

```tsx
import { moreGroups } from "@/lib/navigation";

export function MoreGroups() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">More</h1>
      <div className="grid gap-3 md:grid-cols-2">
        {moreGroups.map((group) => (
          <section className="rounded-xl border bg-white p-4" key={group.label}>
            <h2 className="font-semibold">{group.label}</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Wire routes**

Modify `src/app/calendar/page.tsx`:

```tsx
import { CalendarView } from "@/components/calendar/calendar-view";

export default function CalendarPage() {
  return <CalendarView />;
}
```

Modify `src/app/more/page.tsx`:

```tsx
import { MoreGroups } from "@/components/more/more-groups";

export default function MorePage() {
  return <MoreGroups />;
}
```

- [ ] **Step 6: Run tests and verify GREEN**

Run:

```bash
pnpm test src/components/calendar/calendar-view.test.tsx src/components/more/more-groups.test.tsx
pnpm build
```

Expected: PASS.

- [ ] **Step 7: Commit Calendar and More**

Run:

```bash
git add src/app/calendar src/app/more src/components/calendar src/components/more
git commit -m "feat: add calendar filters and grouped more page"
```

---

### Task 9: Share Preview And Privacy Defaults

**Files:**
- Create: `src/components/share/share-preview.tsx`
- Create: `src/app/share/[shareId]/page.tsx`
- Test: `src/components/share/share-preview.test.tsx`

- [ ] **Step 1: Write failing share preview test**

Create `src/components/share/share-preview.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { SharePreview } from "./share-preview";

describe("SharePreview", () => {
  test("shows public passport data and hides private sections by default", () => {
    render(<SharePreview animal={fixtureAnimals[0]} />);

    expect(screen.getByRole("heading", { name: "Mochi" })).toBeInTheDocument();
    expect(screen.getByText("一般型 / 基因資訊未記錄")).toBeInTheDocument();
    expect(screen.queryByText("成本")).not.toBeInTheDocument();
    expect(screen.queryByText("私人備註")).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test and verify RED**

Run:

```bash
pnpm test src/components/share/share-preview.test.tsx
```

Expected: FAIL because `SharePreview` does not exist.

- [ ] **Step 3: Implement SharePreview**

Create `src/components/share/share-preview.tsx`:

```tsx
import type { Animal } from "@/lib/reptiles/types";
import { formatGeneticsSummary, formatSourceLabel } from "@/lib/reptiles/copy";

export function SharePreview({ animal }: { animal: Animal }) {
  return (
    <article className="space-y-4">
      <section className="rounded-xl border bg-white p-4">
        <p className="text-sm font-medium text-slate-500">{animal.species}</p>
        <h1 className="text-3xl font-semibold">{animal.name}</h1>
        <p className="mt-2 text-slate-700">{formatGeneticsSummary(animal)}</p>
      </section>
      <section className="rounded-xl border bg-white p-4">
        <h2 className="font-semibold">公開護照摘要</h2>
        <p className="mt-2 text-sm text-slate-600">來源：{formatSourceLabel(null)}</p>
        <p className="mt-1 text-sm text-slate-600">分享頁只顯示使用者選定的公開資料。</p>
      </section>
    </article>
  );
}
```

- [ ] **Step 4: Wire share route**

Create `src/app/share/[shareId]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { SharePreview } from "@/components/share/share-preview";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function SharePage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  const animal = await fixtureRepository.getAnimal(shareId);

  if (!animal) notFound();

  return <SharePreview animal={animal} />;
}
```

- [ ] **Step 5: Run test and verify GREEN**

Run:

```bash
pnpm test src/components/share/share-preview.test.tsx
pnpm build
```

Expected: PASS.

- [ ] **Step 6: Commit share preview**

Run:

```bash
git add src/app/share src/components/share
git commit -m "feat: add private-by-default share preview"
```

---

### Task 10: Supabase Schema Preparation

**Files:**
- Create: `supabase/migrations/202605250001_initial_reptile_passport_schema.sql`
- Test: `src/lib/reptiles/schema-contract.test.ts`

- [ ] **Step 1: Write failing schema contract test**

Create `src/lib/reptiles/schema-contract.test.ts`:

```ts
import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

const migrationPath = path.join(process.cwd(), "supabase/migrations/202605250001_initial_reptile_passport_schema.sql");

describe("initial Supabase schema", () => {
  test("contains core passport tables", () => {
    const sql = fs.readFileSync(migrationPath, "utf8");

    for (const table of ["animals", "animal_genes", "husbandry_logs", "breeding_events", "animal_files", "share_links"]) {
      expect(sql).toContain(`create table if not exists ${table}`);
    }
  });
});
```

- [ ] **Step 2: Run test and verify RED**

Run:

```bash
pnpm test src/lib/reptiles/schema-contract.test.ts
```

Expected: FAIL because the migration file does not exist.

- [ ] **Step 3: Add initial migration**

Create `supabase/migrations/202605250001_initial_reptile_passport_schema.sql`:

```sql
create extension if not exists pgcrypto;

create table if not exists animals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid,
  name text not null,
  species text not null,
  morph text,
  sex text not null default 'unknown',
  status text not null default 'active',
  photo_url text,
  acquired_date date,
  hatch_date date,
  location text,
  sire_id uuid references animals(id),
  dam_id uuid references animals(id),
  clutch_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists animal_genes (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  name text not null,
  kind text not null,
  confidence text not null default 'not_recorded',
  source_note text,
  created_at timestamptz not null default now()
);

create table if not exists husbandry_logs (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  record_type text not null,
  recorded_at timestamptz not null,
  payload jsonb not null default '{}'::jsonb,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists breeding_events (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid references animals(id) on delete cascade,
  event_type text not null,
  event_date date not null,
  related_animal_id uuid references animals(id),
  payload jsonb not null default '{}'::jsonb,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists animal_files (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  file_url text not null,
  file_type text not null,
  linked_entity_type text,
  linked_entity_id uuid,
  label text,
  created_at timestamptz not null default now()
);

create table if not exists share_links (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  token text not null unique,
  scope jsonb not null default '{}'::jsonb,
  disabled_at timestamptz,
  created_at timestamptz not null default now()
);
```

- [ ] **Step 4: Run schema contract test and verify GREEN**

Run:

```bash
pnpm test src/lib/reptiles/schema-contract.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit schema preparation**

Run:

```bash
git add supabase/migrations src/lib/reptiles/schema-contract.test.ts
git commit -m "chore: prepare initial Supabase schema"
```

---

### Task 11: Final Verification And Live UI QA

**Files:**
- Modify only files needed to fix issues found by verification.

- [ ] **Step 1: Run full automated verification**

Run:

```bash
pnpm test
pnpm lint
pnpm build
```

Expected: all commands pass with no warnings that indicate broken tests, lint failures, or failed builds.

- [ ] **Step 2: Start the dev server**

Run:

```bash
pnpm dev
```

Expected: app starts on `http://localhost:3000` or the next available port.

- [ ] **Step 3: Browser QA routes**

Open these routes in the Browser plugin:

```text
http://localhost:3000/animals
http://localhost:3000/animals/mochi
http://localhost:3000/log
http://localhost:3000/calendar
http://localhost:3000/more
http://localhost:3000/share/mochi
```

Expected:

- No page is blank.
- No horizontal overflow at mobile width.
- Bottom navigation is visible on mobile.
- Animals home does not look empty for one animal when fixture data is reduced to one animal during local QA.
- `Unknown` does not appear as raw placeholder text.
- `+ Log` links preserve animal context.

- [ ] **Step 4: Fix verification failures with TDD**

For each bug found:

1. Add or update a failing test that reproduces the bug.
2. Run the test and verify it fails for the expected reason.
3. Implement the minimum fix.
4. Run the specific test and full verification again.

- [ ] **Step 5: Commit verification fixes**

Run:

```bash
git status --short
git add <changed-files>
git commit -m "fix: resolve MVP verification issues"
```

Use this commit only if Step 4 changed files.

## Plan Self-Review

Spec coverage:

- Adaptive Animals home: Task 5.
- Global Log and animal-scoped `+ Log`: Tasks 5 and 7.
- Seven husbandry record types: Tasks 2 and 7.
- Animal detail tabs: Task 6.
- Calendar filters: Task 8.
- More grouping: Task 8.
- Share preview and privacy defaults: Task 9.
- Supabase preparation: Task 10.
- Localized unknown/empty state language: Tasks 2, 6, and 9.

Testing discipline:

- Each implementation task starts with a failing test.
- Each task includes a red verification step and a green verification step.
- Final browser QA is included after build verification.

Implementation boundaries:

- The plan creates a fixture-backed vertical slice first.
- Supabase schema is prepared, but full auth and remote persistence are not mixed into the first UI slice.
- No automatic genetic calculation or ownership transfer is included.
