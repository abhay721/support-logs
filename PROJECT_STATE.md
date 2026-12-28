# PROJECT_STATE.md — Support Loga

## Overview
**Support Loga** is a frontend-only IT asset & inventory management prototype built with React, Vite, and Tailwind CSS (Vercel-ready, zero backend). All state is persisted client-side in `localStorage`.

## Tech Stack
- **Framework:** React + Vite (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v3 (`tailwind.config.js` + `postcss.config.js`) + custom minimalist CSS tokens in `src/index.css`
- **Icons:** `lucide-react`
- **Charts:** `recharts`
- **Excel Import/Export:** `xlsx` (SheetJS)
- **Motion:** `framer-motion`
- **Hosting:** Vercel (`vercel.json` SPA rewrites configured)

## Design System & Color Tokens
Aesthetic: **shadcn/ui minimalist** (crisp `1px` borders, clean radii, sharp contrast).

| Token | Value | Usage |
| --- | --- | --- |
| `canvas` (`--color-bg-canvas`) | `#F8F6F1` | Global warm cream background |
| Grid Overlay (`--grid-line`) | `rgba(0, 0, 0, 0.04)` | Subtle `24px × 24px` CSS square grid |
| `surface` (`--color-bg-surface`) | `#FFFFFF` | Cards, panels, modals, containers |
| `border` (`--color-border`) | `#E7E5E0` | Default `1px` structural borders |
| `border-strong` (`--color-border-strong`) | `#D4D1C9` | Hover/emphasis borders |
| `ink` (`--color-text-primary`) | `#111111` | Primary UI, headings, primary buttons |
| `ink-muted` (`--color-text-muted`) | `#6B6862` | Secondary text, labels, metadata |
| Status — Assigned (Emerald) | `#ECFDF5` / `#047857` / `#A7F3D0` | `Assigned` badge |
| Status — In Stock (Amber) | `#FFFBEB` / `#B45309` / `#FDE68A` | `In Stock` badge |
| Status — Faulty (Red) | `#FEF2F2` / `#B91C1C` / `#FECACA` | `Faulty` badge |

Typography: `Inter` (UI) and `JetBrains Mono` (tag IDs, MAC addresses, counters).

## File Structure
```text
support-logs/
├── index.html                      # Entry HTML + Google Fonts (Inter, JetBrains Mono)
├── package.json                    # Dependencies & npm scripts (dev, build, preview)
├── postcss.config.js               # PostCSS Tailwind/Autoprefixer config
├── tailwind.config.js              # Custom design tokens & utility theme
├── vercel.json                     # SPA fallback rewrite config for Vercel
├── vite.config.js                  # Vite React config
├── PROJECT_STATE.md                # Living architecture & progress document
└── src/
    ├── index.css                       # Cream grid background, overflow-x-hidden, base/component utilities
    ├── main.jsx                        # React root entry
    ├── App.jsx                         # InventoryProvider shell, max-w-[1600px] container, responsive nav
    ├── data/
    │   └── mockData.js                 # Seed data: 253 assets, 60 holders, 14 depts, 20 logs
    ├── context/
    │   └── InventoryContext.jsx        # Context API + useReducer store + localStorage sync + dept managers
    ├── utils/
    │   └── exportExcel.js              # Reusable SheetJS helper (full/department/sub-team export + template)
    └── components/
        ├── shared/
        │   └── ui.jsx                  # Badges, bottom-sheet ModalShell, responsive SlideOverDrawer, validateTagId
        ├── DashboardView.jsx           # 4 KPIs, 7/5 Category Stacked Bar Chart + Recent Activity (no dept bar chart)
        ├── DepartmentsView.jsx         # Grid, Manager Slot, Dept Export, Pinout bulk/Edit All/Quick Assign/Delete Holder, Onboarding
        ├── InventoryView.jsx           # Mobile card list + desktop table, History Drawer, Add/Edit/Delete Asset validation
        └── ImportExportView.jsx        # 2×2 card grid, Dept Export dropdown, template, sticky preview/import, reset modal
```

## Exact Data Schema

### 1. Asset (`assets[]`)
```js
{
  tagId: string,           // Prefix series (e.g., 'DTPL-001', 'MAC-001', 'IPP-001')
  category: string,        // 'CPU' | 'Laptop' | 'Monitor' | 'Keyboard' | 'Mouse' | 'UPS' | 'Headphone' | 'Business Phone' | 'Mac Mini' | 'IP Phone'
  brand: string,           // Make & model
  systemName: string|null, // Hostname (DTPL / MAC / IPP)
  macAddress: string|null, // MAC address (DTPL / MAC / IPP)
  processor: string|null,  // CPU spec (DTPL / MAC)
  ram: string|null,        // Memory spec (DTPL / MAC)
  storage: string|null,    // Storage spec (DTPL / MAC)
  gpu: string|null,        // GPU spec (CPU / Laptop / Mac Mini only)
  status: 'In Stock' | 'Assigned' | 'Faulty',
  assignedTo: string|null, // FK -> holders[].holderId
  notes: string,
}
```

**Tag Prefixes:**
- CPU → `DTPL` (`category: 'CPU'`)
- Laptop → `DTPL` (`category: 'Laptop'`)
- Monitor → `MON`
- Keyboard → `KB`
- Mouse → `MOS`
- UPS → `UPS`
- Headphone → `HDP`
- Business Phone → `M`
- Mac Mini → `MAC`
- IP Phone → `IPP`

### 2. Holder (`holders[]`)
```js
{
  holderId: string,             // e.g., 'HLD-001'
  name: string,                 // Person or room name
  optionalEmpId: string | null, // e.g., 'EMP-104' or null for rooms
  department: string,           // One of the 14 DEPARTMENTS
  subTeam: string | null,       // 'GGL' | 'CL' for Logistics, else null
  isRoom: boolean,              // true for Conference Room
  isManager: boolean,           // true for default department managers
  status: 'Active' | 'Left',
}
```

**Departments (14) — 60 Total Holders:**
- `MD / Founder Office`: `1` (`isManager: true`)
- `COO`: `1` (`isManager: true`)
- `IT Support & DevOps`: `5` (`isManager: true` × 1)
- `HR`: `5` (no default manager — *"No Manager Assigned"* state)
- `IT Development`: `6` (`isManager: true` × 1)
- `SEO & Marketing`: `5` (`isManager: true` × 1)
- `BDE`: `5` (no default manager — *"No Manager Assigned"* state)
- `Project Coordinator & Manager`: `5` (`isManager: true` × 1)
- `Logistics`: `6` (`3` `GGL` + `3` `CL`, `isManager: true` × 1)
- `Travel - FlightDaddy`: `5` (`isManager: true` × 1, all 5 assigned `IPP`)
- `Travel - Millwoods Travel`: `5` (`isManager: true` × 1, all 5 assigned `IPP`)
- `Ticketing Support`: `5` (`isManager: true` × 1)
- `Conference Room`: `1` (`isRoom: true`)
- `Accounts`: `5` (no default manager — *"No Manager Assigned"* state)

**1-to-Many Relational Examples in Seed Data (253 Assets: 238 Assigned, 12 In Stock, 3 Faulty):**
- `HLD-003` (Vikram Nair, IT Support & DevOps): 2 `UPS` (`UPS-001`, `UPS-002`) + 1 `CPU` (`DTPL-003`) + 1 `Laptop` (`DTPL-004`)
- `HLD-013` (Rohan Kulkarni, IT Development): 2 `Laptop` (`DTPL-014`, `DTPL-015`) + 1 `Mac Mini` (`MAC-001`)
- `HLD-040` (Meera Krishnan, Travel - FlightDaddy): 2 `IP Phone` (`IPP-001`, `IPP-002`)
- `HLD-055` (Main Conference Room, `isRoom: true`): 2 `Monitor` (`MON-045`, `MON-046`) + 1 `Mac Mini` (`MAC-003`) + 1 `IP Phone` (`IPP-013`)

### 3. Assignment Log (`assignmentLogs[]`)
```js
{
  logId: string,       // e.g., 'LOG-001'
  tagId: string,       // Asset tagId (or 'BULK' for bulk import summary)
  holderId: string|null,
  holderName: string,
  department: string,
  action: string,      // 'Added' | 'Assigned' | 'Reassigned' | 'Returned' | 'Handover' | 'Bulk Import'
  timestamp: string,   // ISO-8601 timestamp
  notes: string,
}
```

## State Management (`Context API + useReducer`)
- **Provider:** `InventoryProvider` (`src/context/InventoryContext.jsx`)
- **Hook:** `useInventory()`
- **Persistence:** `localStorage` key `support-loga-inventory-v2`
- **Reducer Actions (`ACTIONS`):**
  - `ADD_ASSET` — adds a unique asset, assigns if `assignedTo` is valid, appends audit log.
  - `UPDATE_ASSET` — edits an existing asset (with Tag ID rename propagation to logs), appends `Updated` / `Reassigned` / `Returned` audit log.
  - `DELETE_ASSET` — permanently removes an asset by `tagId` and deletes its related `assignmentLogs` entries so no orphan logs remain; persists immediately to `localStorage`.
  - `EDIT_ASSETS_BATCH` — atomically batch-edits multiple assets from the Pinout Drawer inline `Edit All` mode (validates Tag ID uniqueness, propagates renames to logs, appends `Updated` audit logs).
  - `REASSIGN_ASSET` — transfers an asset to a holder, sets status `Assigned`, appends audit log.
  - `RETURN_ASSET` — clears `assignedTo`, sets status `In Stock` or `Faulty`, logs prior holder.
  - `BULK_REASSIGN_RETURN` — atomically reassigns multiple selected assets to another holder/room or returns them to `In Stock` / `Faulty`, appending one audit log per asset.
  - `HANDOVER_ALL` — transfers all assets from `fromHolderId` to `toHolderId` (or returns all to `In Stock` when `returnToStock: true`), optionally marks previous holder `Left`, appends per-asset handover/return logs.
  - `ONBOARD_HOLDER` — atomically creates a holder, allocates selected backup items, registers new compute/IP Phone assets, and appends audit logs.
  - `DELETE_HOLDER_AND_ASSETS` — permanently removes a holder, all assets currently assigned to that `holderId`, related `assignmentLogs` entries (by `holderId` or removed `tagId`), and clears any `departmentManagers` reference; persists immediately to `localStorage`.
  - `SET_DEPARTMENT_MANAGER` — assigns or clears a department's manager pinout slot (`departmentManagers` map).
  - `BULK_IMPORT` — merges (or replaces) imported `assets`, `holders`, and `assignmentLogs` for SheetJS workflows.
  - `RESET_DEMO` — clears `localStorage` and restores seed data from `getSeedState()`.

## Responsive Breakpoints & Layout
- **Container Scaling:** `max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8` with `overflow-x-hidden` on root shell and `html, body, #root`.
- **Mobile (`360px–639px`):**
  - Header splits cleanly into brand + `Reset` row and horizontally scrollable single-line tab strip (`sm:hidden`).
  - Inventory switches to full-width **Card List view** (`md:hidden`) with zero horizontal scrolling.
  - Modals behave as bottom sheets (`items-end rounded-t-2xl max-h-[90vh]`), drawers expand full-width (`w-full`).
  - Department holder list stacks cleanly per card without clipped text; Manager Slot stacks vertically.
- **Tablet (`640px–1023px`):**
  - Single-row top navbar with all 4 tabs; KPIs in 2 columns (`sm:grid-cols-2`); Departments in 2 columns (`sm:grid-cols-2`); Import/Export cards in 2 columns (`md:grid-cols-2`).
  - Inventory switches to scrollable compact table (`hidden md:block overflow-x-auto`).
- **Desktop (`1024px–1439px`):**
  - KPIs in 4 columns (`lg:grid-cols-4`); Departments in 3 columns (`lg:grid-cols-3`); Dashboard chart (`xl:col-span-7`) and Recent Activity (`xl:col-span-5`) stack at `lg` and go side-by-side at `xl`.
- **Large / Ultrawide (`1440px+`):**
  - Departments expand to 4 columns (`xl:grid-cols-4`); centered `max-w-[1600px]` frame keeps charts, cards, and tables balanced without overstretching.

## Completed Work
- Initialized Vite + React + Tailwind CSS v3 project (Vercel-ready).
- Installed `recharts`, `lucide-react`, `xlsx`, and `framer-motion`.
- Configured warm cream `#F8F6F1` background with `24px × 24px` subtle grid and minimalist `#FFFFFF` / `#E7E5E0` / `#111111` design tokens.
- Authored `src/data/mockData.js` with 42 realistic assets, 16 holders across all 14 departments, 1-to-many holder examples, and 10 initial assignment logs.
- Implemented `src/context/InventoryContext.jsx` with `InventoryProvider`, `useInventory()`, `localStorage` persistence, and all 6 reducer actions (including atomic `returnToStock` offboarding mode inside `HANDOVER_ALL`).
- Built shared minimalist UI primitives in `src/components/shared/ui.jsx` (StatusBadge, LogActionBadge, SlideOverDrawer, ModalShell, ReassignAssetModal, ReturnAssetModal, formatters & helpers).
- Built `src/App.jsx` wrapping the app in `<InventoryProvider>` with sticky top navbar, "Support Loga" brand mark, 4 tabs (`Dashboard`, `Departments`, `Inventory`, `Import / Export`) with Framer Motion `layoutId` underline indicator, and Reset Demo control.
- Built `src/components/DashboardView.jsx` with 4 clickable KPI cards (amber low-stock warning dot if any category has `< 2` in stock), stacked Category-wise Recharts bar chart, horizontal Department-wise Recharts bar chart, and Recent Activity feed (latest 6 logs).
- Built `src/components/DepartmentsView.jsx` with Level 1 department grid, Level 2 holder list (with `All` / `GGL` / `CL` sub-team tabs for Logistics and compact grouped summaries like `2× UPS`), Level 3 pinout slide-over drawer, quick Reassign/Return actions, and Employee Left / Handover All modal (return all/each to Backup or reassign all to another holder).
- Built `src/components/InventoryView.jsx` with instant global search, category pills, status dropdown, compact non-overflowing table, Asset History slide-over drawer with chronological `assignmentLogs` timeline, and dynamic `+ Add New Asset` modal (auto-prefix Tag ID + conditional Compute/MAC fields).
- Built complete `src/components/ImportExportView.jsx` using SheetJS (`xlsx`):
  - Sample template download (`Support_Loga_Template.xlsx`) with exact 14 headers, column widths, and 3 sample rows (CPU, Laptop, Monitor).
  - Drag-and-drop / file picker `.xlsx` & `.csv` upload with client-side Preview & Validation table (`New` vs `Duplicate Tag ID — Will Skip` vs `Invalid`), summary counters, auto-creation of missing holders (`Holder Name` + `Department`), `BULK_IMPORT` dispatch, and `Added` audit log entries.
  - Multi-sheet Excel export (`Support_Loga_Inventory.xlsx`) with `Current_Inventory` and `Assignment_History` sheets (sized column widths, no raw internal IDs).
  - `Reset Demo Data` card with confirmation modal dispatching `RESET_DEMO`.

- Completed full **Responsive Design & UI Polish pass** (`360px` → `1600px+`):
  - Scaled root shell to `max-w-[1600px]`, added `overflow-x-hidden`, and built a dedicated mobile scrollable tab strip in `App.jsx`.
  - Updated `DashboardView.jsx` to 4 responsive KPIs, **removed** the Department-wise Horizontal Bar Chart, and paired the Category Stacked Bar Chart (`xl:col-span-7`, `<ResponsiveContainer width="100%" height={300}>`) with Recent Activity (`xl:col-span-5`).
  - Added **Department Manager Slot** banner (`SetManagerModal`) and **Onboarding / Kit Allocation Modal** (`Desktop PC` / `Laptop Only` / `Mac Mini`, Pick from Backup or Add New, Multi IP Phone qty + MAC Address, live Tag ID duplicate/mismatch validation) inside `DepartmentsView.jsx`, plus responsive stacked mobile holder rows.
  - Added mobile **Card List view** (`md:hidden`), scrollable tablet/desktop table (`hidden md:block overflow-x-auto`), **Add / Edit Asset Modal** with live Tag ID duplicate (red) & prefix-mismatch (amber) alerts, and full-width mobile History Drawer in `InventoryView.jsx`.
  - Converted `ImportExportView.jsx` into a clean `grid-cols-1 md:grid-cols-2 gap-4` card layout with expandable sticky-header Preview & Validation Table (`overflow-x-auto max-h-[420px]`).
- Added 3 focused workflow upgrades:
  - **Combined Kit Changes in Employee Pinout Drawer (`DepartmentsView.jsx` & `InventoryContext.jsx`):** per-item checkboxes + `Select All`, bulk `Reassign Selected` & `Return Selected to Backup` modals (`BULK_REASSIGN_RETURN`), and inline `Edit All` mode with live Tag ID duplicate/prefix-mismatch alerts and `Save All Changes` (`EDIT_ASSETS_BATCH`).
  - **Department-Wise Excel Export (`src/utils/exportExcel.js`, `DepartmentsView.jsx`, `ImportExportView.jsx`):** shared SheetJS helper generating clean two-sheet workbooks (`Current_Inventory` + `Assignment_History`, no raw `holderId`), `Export [Department] (.xlsx)` button in department header (respecting Logistics `All` / `GGL` / `CL`), and Department dropdown in `ImportExportView.jsx`.
  - **Instant Inline Quick Assign (`DepartmentsView.jsx`):** `+ Assign / Add Item` button inside Pinout Drawer (Pick from Backup or Add New Tag ID with live validation), immediately pinning newly added/assigned items at the top with a session **`New`** emerald badge and updating Department summary + Dashboard KPIs/Recent Activity in sync.
- Expanded `src/data/mockData.js` to realistic org headcounts (**60 holders**, **253 unique assets** — `238` Assigned, `12` In Stock, `3` Faulty — and **20 assignment logs**):
  - `MD / Founder Office` (1, `isManager: true`), `COO` (1, `isManager: true`), `Conference Room` (1, `isRoom: true`), `Logistics` (6: `3 GGL` + `3 CL`), `IT Development` (6), and `5` each in all other departments (`Travel - FlightDaddy` & `Travel - Millwoods Travel` all assigned `IPP`).
  - Marked `isManager: true` across 10 departments (leaving `HR`, `BDE`, `Accounts` without one for *"No Manager Assigned"* state); updated `InventoryContext.jsx` to derive default managers from `isManager` and bumped storage key to `support-loga-inventory-v2`.
  - Updated `ImportExportView.jsx` reset banner/card counts dynamically from seed constants.
- Added **Delete Holder + Full Inventory Option (`InventoryContext.jsx` & `DepartmentsView.jsx`):**
  - Added `DELETE_HOLDER_AND_ASSETS` reducer action (`holderId`) permanently removing the holder, all assets assigned to them, related `assignmentLogs`, and any `departmentManagers` reference, with immediate `localStorage` persistence.
  - Added a subtle muted-red Danger Zone at the bottom of the Employee Pinout Drawer with **Delete Person & All Assigned Assets** opening `DeleteHolderConfirmModal` listing the holder's name, exact asset count, and Tag IDs (`Cancel` / `Yes, Delete Permanently`).
- Added **Delete Asset Option (`InventoryContext.jsx` & `InventoryView.jsx`):**
  - Added `DELETE_ASSET` reducer action (`tagId`) permanently removing the asset and its related `assignmentLogs` entries with immediate `localStorage` persistence.
  - Added muted-red Trash / Delete buttons to desktop table actions, mobile cards (`md:hidden`), and a bottom Danger Zone inside the Asset History Drawer, all opening `DeleteAssetConfirmModal` (`Tag ID`, `Category`, `Brand`, current holder, `Cancel` / `Yes, Delete Asset`).
- Removed standalone `CinematicView.jsx` and upgraded **Global Cinematic UI Feel & Motion Polish** across the main app:
  - Removed `src/components/CinematicView.jsx` and its `Present` / `Cinematic View` toggle, imports, and state from `src/App.jsx`.
  - Upgraded the sticky top navbar (`App.jsx`) to a glassmorphic surface (`bg-[#F8F6F1]/80 backdrop-blur-md border-b border-[#E7E5E0]/80 sticky top-0 z-40`) with smooth Framer Motion `layoutId` tab indicators.
  - Refined global `<AnimatePresence mode="wait">` page transitions (`y: 10 → 0 → -6`, `duration: 0.24`, `[0.22, 1, 0.36, 1]`).
  - Added ambient card depth (`.surface-card`: `shadow-[0_2px_10px_rgba(0,0,0,0.03)]`) and interactive hover lift (`.surface-card-interactive`: `hover:shadow-[0_10px_28px_rgba(0,0,0,0.07)] hover:-translate-y-0.5 transition-all duration-200`) in `src/index.css`.
  - Added staggered entrance animations to KPI cards (`DashboardView.jsx`) and Department cards (`DepartmentsView.jsx`).
  - Upgraded `SlideOverDrawer` and `ModalShell` (`src/components/shared/ui.jsx`) with `bg-black/25 backdrop-blur-[2px]` backdrops and crisp `[0.22, 1, 0.36, 1]` slide/scale animations.
  - Polished headings and numeric counters with `tracking-tight tabular-nums`.
  - Status: **Frontend prototype 100% Vercel-ready**.

## Next Step
**Deploy to GitHub & Vercel, then containerize with Dockerfile + Nginx on Ubuntu Server VM**
