# Reptile Passport IA/UX Design

Date: 2026-05-25

## Purpose

This design defines the first Web/PWA information architecture for Reptile Passport. The product is not a generic pet diary. It is a passport-first husbandry system where each reptile has a durable life record that can collect identity, care history, genetics, breeding context, files, and shareable summaries.

The first version focuses on personal keepers. It must work well for someone with one reptile and also scale cleanly to a small collection of roughly 4-15 animals.

## Product Direction

The chosen approach is **Passport-First IA with a lightweight hybrid navigation shell**.

The app opens around animals, not around tasks. The primary product object is the individual animal. Daily care actions, history, genetics, breeding context, files, and sharing all attach back to that animal.

The app still needs global workflows for logging, calendar review, and secondary tools. Those live in the bottom navigation and grouped More area.

## Top-Level Navigation

Mobile bottom navigation:

- Animals
- Log
- Calendar
- More

Desktop may adapt this into a sidebar or top navigation, but the same information architecture remains.

Navigation responsibilities:

- **Animals** is the home surface and primary entry into individual animal passports.
- **Log** is for creating new records. It is not for browsing history.
- **Calendar** is the time-based view for reminders, logs, and breeding events.
- **More** is a grouped tool area, not a miscellaneous drawer.

## Animals Home

Animals is adaptive by animal count.

### One-Animal Mode

When the user has one animal, Animals should feel like that animal's passport home, not a mostly empty grid.

It should show:

- Large photo or visual placeholder
- Name
- Species
- Morph or genetics summary
- Care summary
- Primary `+ Log`
- Entry points to Passport and Timeline

### Two-to-Three-Animal Mode

Use larger, more comfortable cards. Each card may include:

- Photo
- Name
- Species or morph line
- Two or three care badges
- Short genetics or morph label
- One `+ Log` action

### Four-or-More-Animal Mode

Use a scannable grid or list. Cards should be denser and stable:

- Photo
- Name
- Identity line
- Care badges
- Short genetics or morph label
- One `+ Log` action

The first version can auto-adjust density by animal count. Later versions may add a `Comfort / Compact` or `Card / List` view switch.

### Animal Card Rules

- Tapping the card opens the animal page.
- The only card-level quick action is `+ Log`.
- Edit, Move, Share, and Files are not shown directly on the card.
- Badges must include text or icon labels and cannot rely on color alone.
- Card dimensions, image ratio, and text wrapping must be stable across long names and mixed languages.

## Animal Detail Page

The animal page is the core of the product. It is the life record center for one animal.

Tabs:

- Passport
- Timeline
- Genetics
- Breeding
- Files

### Passport

Passport is the default tab. It summarizes who this animal is and its current state.

It includes:

- Photo
- Name
- Species
- Morph
- Sex
- Birthday or hatch date, if known
- Acquired date, if known
- Source
- Current status
- Current location
- Care summary
- QR/share summary
- Genetics summary

### Timeline

Timeline is for reading existing history. It is not the creation flow.

The top of Timeline should show lightweight summaries and trends:

- Current weight and recent weight change
- Last feeding
- Last waste
- Last shed
- Recent health observation
- Lightweight weight and feeding-interval trends

Below the summary is a filterable event stream:

- All
- Feeding
- Weight and length
- Waste
- Shed
- Cleaning and water
- Health
- Breeding events, when enabled

### Genetics

Genetics is structured, evidence-aware, and future-proofed for inheritance tools without requiring calculation in v1.

It supports:

- Visible genes
- Het
- Possible het
- Confidence
- Source
- Evidence attachments
- Future placeholder for genetic calculator or inheritance preview

The first version does not perform automatic genetic probability calculation.

### Breeding

Breeding supports both relationships and breeding event history.

It supports manual creation or linking of:

- Sire
- Dam
- Clutch
- Pairing
- Offspring
- Breeding events such as pairing, laying/birth, incubation, hatching, and first feeding

The first version does not perform automatic inheritance prediction.

### Files

Files is an attachment center.

It supports:

- Animal photos
- Shed or health photos
- Purchase documents
- Genetics or lineage documents
- Vet documents
- Other attachments

Files may exist independently, but each file can also link back to a Timeline record, Genetics evidence item, Breeding event, or Passport field.

## Logging Flow

Log is the creation path for husbandry records.

Version 1 record types:

- Feeding
- Weight
- Length
- Waste
- Shed
- Cleaning or water change
- Health observation

The flow is an independent page with a two-step wizard experience.

Step 1:

- Choose animal
- Choose record type
- Offer recent animals and search

Step 2:

- Show the form fields for the selected record type

Entry behavior:

- From bottom nav `Log`, the user chooses an animal and record type.
- From an animal page `+ Log`, the animal is preselected.
- Save returns to the originating context when possible.

Form UX rules:

- Use visible labels, not placeholder-only fields.
- Show errors near the relevant field.
- Autosave long drafts.
- Keep mobile forms short through progressive disclosure.
- Use stable URLs so back navigation and deep linking work.

## Calendar

Calendar is a time-based view with filters.

Filters:

- Care
- Logs
- Breeding

Default view:

- Care only

The user can enable Logs or Breeding when they want a fuller timeline-like calendar.

## More

More is grouped into four sections:

- **Care Tools**: beginner checklist, refusal observation, shed mode, vet summary
- **Breeding**: Breeding Workspace, pairings, clutches, offspring
- **Data**: Files Library, export/import, QR/share
- **Settings**: profile, reminder rules, preferences, data safety

More must not become an unstructured list.

## Share And QR

Version 1 supports sharing, not full ownership transfer.

It includes:

- Public view page
- Share link
- QR code
- Preview before sharing
- Selectable data scope
- Care summary sharing for vets, sellers, shops, or trusted helpers
- Animal passport sharing with Passport, Timeline summary, and Genetics summary

The IA and data model should leave room for future ownership transfer, but v1 does not implement buyer acceptance, ownership change, warranty workflow, or seller retained records.

Privacy rules:

- Cost data is private by default.
- Private notes are private by default.
- Internal documents are private by default.
- A share preview is required before publishing or copying a link.
- Share links can be disabled or regenerated.

## Unknown And Empty-State Language

Unknown or missing data is a valid state, not an error.

The UI must not expose raw English placeholders such as `Unknown` throughout a Chinese interface. Labels should be localized and contextual.

Examples:

- Unknown sire: `父系未記錄`
- Unknown dam: `母系未記錄`
- Unknown clutch: `來源窩次未記錄`
- Unknown genotype: `基因型未記錄`
- Normal ball python with no genotype detail: `一般型 / 基因資訊未記錄`
- Source not provided: `來源未提供`
- Not yet confirmed: `尚未確認`
- No het data: `未記錄 het 資訊`

These states should use neutral styling. They should not be red, alarming, or visually treated as validation failures. Where useful, the UI can offer a quiet action such as `補充來源`, `新增證據`, or `更新資料`.

Sharing pages must show unknown data honestly and must not infer or invent missing genetics, lineage, or breeding information.

## Responsive Strategy

The product is mobile-first, but desktop must be fully usable.

Mobile:

- Bottom navigation
- Animal-count-adaptive home
- Two-step Log wizard
- Horizontally scrollable animal detail tabs
- Natural vertical page scrolling

Desktop:

- Sidebar or top navigation
- Animals grid/list adaptation
- Better editing layouts for Genetics, Breeding, and Files
- Possible two-column animal detail view with Passport summary beside active tab content

All core workflows must work on mobile.

## MVP Scope

In scope:

- Adaptive Animals home
- Animal detail tabs
- Global Log and animal-scoped `+ Log`
- Seven husbandry record types
- Calendar with Care, Logs, and Breeding filters
- More grouped into Care Tools, Breeding, Data, and Settings
- Share/QR public view and summary sharing
- Structured Genetics and Breeding data without automatic calculation
- Files as an attachment center
- Neutral localized handling of unknown data

Out of scope:

- Full ownership transfer
- Automatic genetic prediction
- Voice input
- AI image recognition
- Shop batch workflows
- Marketplace
- ERP/accounting
- Payment or live animal sales flow

## Validation Checklist

- One-animal mode feels intentional and complete.
- Two-to-three-animal mode gives comfortable detail.
- Four-or-more-animal mode is scannable.
- Log and Timeline are not confused.
- The user can create all seven log types on mobile.
- Passport, Timeline, Genetics, Breeding, and Files have clear boundaries.
- Unknown genetics or parents look like normal incomplete records, not broken UI.
- Share preview does not leak private cost, notes, or internal files.
- Calendar is useful with Care only by default and can expand via filters.
- More remains grouped and understandable.
