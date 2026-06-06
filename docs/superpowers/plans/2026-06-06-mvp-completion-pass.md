# Reptile Passport MVP Completion Pass

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the remaining Web MVP gaps after the first animal care, logging, genetics, and breeding slices are usable.

**Architecture:** Keep the MVP local-first using the existing `Animal` profile object and localStorage repositories. Add one vertical slice at a time with failing tests first, then migrate to Supabase only after the UX and data boundaries are stable.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, Vitest, Testing Library, localStorage-backed repositories, future Supabase Storage/PostgreSQL.

---

## Current MVP Status

- [x] Adaptive Animals home exists.
- [x] Animal detail tabs exist.
- [x] Global Log and animal-scoped log entry exist.
- [x] Seven husbandry record types exist.
- [x] Timeline can filter and edit log records.
- [x] Structured Genetics and Breeding are editable without automatic calculation.
- [x] Files tab now supports local attachment upload, categorization, notes, display, and deletion.

## Remaining MVP Tasks

### Task 1: Files Attachment Center

**Status:** Completed in this pass.

**Files:**
- Modified: `src/lib/reptiles/types.ts`
- Modified: `src/components/animal-detail/animal-detail-page.tsx`
- Modified: `src/components/animal-detail/managed-animal-detail-page.test.tsx`
- Modified: `src/components/animals/animals-manager.tsx`

- [x] Add `AnimalAttachment` fields to the animal model.
- [x] Write a failing test for uploading and deleting a file in the Files tab.
- [x] Implement the Files tab form, attachment list, and delete action.
- [x] Verify persistence through `ANIMALS_STORAGE_KEY`.

### Task 2: Share Scope Controls And Real Preview

**Goal:** Let the user preview what is public before sharing.

**Files:**
- Modify: `src/components/share/share-preview.test.tsx`
- Modify: `src/components/share/share-preview.tsx`
- Modify: `src/components/share/managed-share-preview.tsx`

- [ ] Write a failing test that toggles timeline summary, genetics summary, and files visibility independently.
- [ ] Implement checkbox scope controls with Chinese labels.
- [ ] Keep private notes, cost data, and internal files hidden by default.
- [ ] Show a copyable share URL and a visible QR area.
- [ ] Run `pnpm exec vitest run src/components/share/share-preview.test.tsx src/components/share/managed-share-preview.test.tsx`.

### Task 3: Calendar Uses Real Care And Log Data

**Goal:** Make Calendar useful instead of just a static filter surface.

**Files:**
- Modify: `src/components/calendar/calendar-view.test.tsx`
- Modify: `src/components/calendar/calendar-view.tsx`
- Read: `src/lib/reptiles/log-records.ts`

- [ ] Write a failing test that saved feeding, weight, shed, and breeding records appear when the matching filter is enabled.
- [ ] Keep Care as the default view.
- [ ] Add compact date-grouped rows with record-type icons.
- [ ] Run `pnpm exec vitest run src/components/calendar/calendar-view.test.tsx`.

### Task 4: Attachments Link Back To Records And Evidence

**Goal:** Let uploaded files become useful evidence instead of loose files.

**Files:**
- Modify: `src/components/animal-detail/managed-animal-detail-page.test.tsx`
- Modify: `src/components/animal-detail/animal-detail-page.tsx`
- Modify: `src/lib/reptiles/types.ts`

- [ ] Write a failing test that a file can be linked to a genetics evidence item.
- [ ] Add a lightweight link target selector for Passport, Genetics, Breeding, Timeline record, or unlinked.
- [ ] Display the link target in the Files list.
- [ ] Run `pnpm exec vitest run src/components/animal-detail/managed-animal-detail-page.test.tsx`.

### Task 5: Supabase Readiness Pass

**Goal:** Prepare the transition from localStorage MVP to real persistence without changing UX.

**Files:**
- Review: `src/lib/reptiles/animal-storage.ts`
- Review: `src/lib/reptiles/log-records.ts`
- Create or modify: Supabase migration files when the schema directory is introduced.

- [ ] Write schema contract tests for animals, log records, attachments, genes, breeding events, and feed item presets.
- [ ] Keep large file bytes out of PostgreSQL and route future uploads to Supabase Storage.
- [ ] Keep localStorage as the demo fallback until Auth and RLS are ready.
