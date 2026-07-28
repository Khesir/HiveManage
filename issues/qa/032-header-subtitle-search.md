---
id: issue-032
title: "Header: page subtitle + functional search input"
feature: app-shell
status: qa
created_at: 2026-07-27
tags: [afk, p2]
---

# [032] Header: page subtitle + functional search input

**Type:** AFK
**Priority:** P2
**Blocked by:** None

---

## What to build

The design's header (`docs/design/PC-BEE-Redesign.dc.html`) renders a `pageSubtitle` under the page title (line 284) and wires the search input to `{{ searchQuery }}`/`onSearchChange` (line 290). `frontend/src/components/appLayout/main-layout.tsx` only tracks a single `title` string (no subtitle field anywhere), and the search `<input>` has no `value`/`onChange` — it's decorative.

1. Add a subtitle field alongside the existing title mechanism (likely extending whatever hook currently sets the header title — e.g. `use-head-title.ts`) and set a sensible subtitle per page (short description of what the page shows, matching the tone of subtitles already used on individual page headers like "Job orders and repair ticket tracking").
2. Wire the search input to actually do something — decide scope: global search across entities (bigger) vs. page-local filter (smaller, matches "search" affordances already present on list pages). Default to page-local filtering if a page already has a filterable list; flag in the Log if a page has no obvious search target.

---

## Acceptance criteria

- [ ] Header shows a subtitle under the page title, set per-route
- [ ] Header search input is functional (typing filters/searches something real) on at least the pages where a search target is obvious (Products, Employees, Customers, Sales, Orders, Suppliers)
- [ ] No regression to existing per-page search/filter controls that already exist

---

## Tests required

No — frontend-only; manual QA that subtitle changes per route and search actually filters.

---

## Notes

Several list pages already have their own search/filter inputs (per the audit) — avoid duplicating logic; the header search should either delegate to the existing per-page filter state or be scoped clearly as global.

---

## Log

_Updated as work progresses._

- Added `subtitle`/`setSubtitle` to `use-head-title.ts` (zustand store) and a `subtitle` prop on `ContentLayout` (`content-layout.tsx`), rendered under the title in `main-layout.tsx`. Set a per-route subtitle on all 39 `ContentLayout` call sites under `frontend/src/pages/**`, matching the tone of existing page subtitles (e.g. "Job orders and repair ticket tracking").
- Added `use-header-search.ts` (zustand store: `query`, `placeholder`, `handler`, `setQuery`, `registerSearch`). The header `<input>` in `main-layout.tsx` is now controlled (`value`/`onChange`) and disabled when no page has registered a handler.
- Wired `registerSearch` into the four list-table components that already had a client-side column-filter search box: `product-table.tsx`, `employee-table.tsx`, `customer-table.tsx`, `supplier-table.tsx` — the header input now drives the same `table.getColumn(searchKey)?.setFilterValue(...)` used by each page's own existing "Filter" search box (no new filter logic, no duplication, no regression to the existing controls).
- **Flagged, not wired:** Sales (`sales-table.tsx`) and Orders (`order-table.tsx`) list tables have no existing search/filter mechanism at all — `useReactTable` is configured with `manualFiltering: true` and no `columnFilters`/`searchKey`, and there's no local search input on either page today. Wiring header search into these would require adding a new server-side search query param + refetch plumbing in the pages' data-fetching hooks, which is beyond this issue's "delegate to existing per-page filter state" scope. Header search input remains disabled (placeholder, no handler) on these two routes. Recommend a follow-up issue to add search filtering to Sales/Orders list pages.
- Verified `cd frontend && npx tsc --noEmit` shows the same ~6 pre-existing unrelated errors (product order-list, add-batch-qty-form, sales-tab type mismatches, two unused-import warnings) and no new errors from these changes.

## Bug

_QA rejection (2026-07-28), automated QA pass._

The subtitle mechanism works everywhere and header search genuinely works on Products and Employees. It does not work on the other two pages this issue names:
- **Customers**: typing in the header search box updates the table's internal filter state, but nothing forwards that value to the page's data-fetch — no request is ever re-issued with a name filter. The backend customer-list endpoint already supports a name filter; the wiring to use it from the header search was never added.
- **Suppliers**: worse — the typed value is pushed to the URL under the wrong query key (looks like a copy-paste of the product-name key), the supplier list-fetch doesn't read any name-related query key at all, and the backend supplier endpoint has no name-filter support to begin with.

These are two independent, separately-fixable defects that happen to produce the same symptom (typing does nothing). Fix Customers by wiring the existing filter value into its data-fetch (same pattern already working for Products/Employees). Fix Suppliers by correcting the query key, wiring the list-fetch to read it, and adding name-filter support to the backend supplier endpoint (the one genuinely new piece of backend work in this rejection).

- **2026-07-28 fix — Customers:** `customer-table.tsx` set the column filter on the header search input but never forwarded it anywhere. Added the same debounce + `navigate(...)` wiring already used by `product-table.tsx`/`supplier-table.tsx`: the debounced `searchValue` is now pushed into the URL under `fullname` (matching the backend's existing `getAllCustomer(..., fullname)` param, confirmed in `backend/src/api/cms/customer/customer.service.ts` and `customer.controller.ts` which already reads `req.query.fullname`). `customer-list.tsx` now reads `searchParams.get('fullname')` and appends `&fullname=...` to its `GET /api/v1/cms/customer` fetch, with `fullname` added to the fetch effect's dependency array. No backend change needed for Customers — the filter already existed, it just wasn't wired.
- **2026-07-28 fix — Suppliers:** Three defects fixed:
  1. `supplier-table.tsx`'s debounce-driven `navigate(...)` effect was pushing the typed value to the URL under `product_name` (copy-pasted from the product table). Changed both the set and clear branches to use `supplier_name`.
  2. `supplier-list.tsx` never read any name-related query param at all. Added `const supplier_name = searchParams.get('supplier_name') || undefined;` and appended `&supplier_name=${supplier_name}` to the `GET /api/v1/ims/supplier` fetch, with `supplier_name` added to the fetch effect's dependency array.
  3. The backend had no name-filter support at all. Added TDD-first: `backend/test/supplier.search.test.ts` (creates two suppliers with distinct names, asserts a `GET /api/v1/ims/supplier?supplier_name=<name>` search returns only the matching one, and a partial-name match also succeeds) — confirmed red (both suppliers returned) before implementing. Fix: `supplier.service.ts#getAllSupplier` now takes an additional `supplierName` param and applies `like(supplier.name, '%<value>%')` alongside the existing `isNull(deleted_at)` / `profile` conditions (same `and(...conditions)` pattern used in `customer.service.ts#getAllCustomer`); `supplier.controller.ts#getAllSupplier` reads `req.query.supplier_name` and passes it through. Query param chosen as `supplier_name` for consistency with the existing `product_name` convention on the product endpoint.
- Verified `cd backend && npx jest --runInBand`: 17 suites, 83 tests, all passing (including the 2 new supplier-search tests), no regressions.
- Verified `cd frontend && npx tsc --noEmit`: same pre-existing errors as before (order-list `cost_price`, add-batch-qty-form and sales-tab type mismatches, two unused-import warnings) — no new errors from these changes.

## Flagged

- `backend/src/api/ims/supplier/supplier.service.ts#getAllSupplier` / `supplier.controller.ts#getAllSupplier` do not implement pagination at all — no `limit`/`offset` params, and the response has no `total_data` field — even though `supplier-list.tsx` already assumes both (`res.total_data`, and sends `limit`/`offset` in the query string that the backend silently ignores). This predates this issue and is out of scope for a header-search fix; recommend a follow-up issue to add real pagination to the supplier endpoint (mirroring `customer.service.ts#getAllCustomer`'s `limit`/`offset`/`totalData` pattern).
- `supplier.controller.ts#getAllSupplier` reads `req.query.relationship` but passes it into the service's `profile` parameter (pre-existing naming mismatch, unrelated to the `supplier_name` param added here) — left untouched since it's outside this issue's scope.
