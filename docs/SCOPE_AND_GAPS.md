# HiveManage — Scope, Features & Gap Analysis

Target users: small-to-mid businesses running either **product resale** (retail/POS + inventory) or **tech service** (repair shops, IT service providers running job orders/tickets) — or both in a hybrid model (many repair shops also sell parts/accessories).

---

## 1. Current Scope (what the system already does)

### 1.1 Employee Management (EMS)
- Departments, designations, positions, employee records (personal + employment info).
- Employee onboarding creates a linked `user` account (default password) in one transaction — profile photo upload supported.
- Roles exist as labels only (see Gap 4.1 — no enforcement).

### 1.2 Inventory Management (IMS)
- Categories, suppliers, products (with images, multi-category tagging).
- Stock is tracked as **purpose-bucketed quantities** on the product record: `total`, `sale`, `service`, `rent`, `damage`, `sold` — this is more granular than a single stock counter and already models the resale + service hybrid use case at the data level.
- Per-unit serialization (`serializeProduct`): serial/IMEI-style tracking with condition/status (New/Used/Damaged/Returned...).
- Supplier purchase orders with line items and a dedicated transaction log (`orderLog`) for status/audit history.
- Product-level audit trail (`ProductLog`/`employeeLog`) on create/update.

### 1.3 Sales (POS) & Job Orders (tech service)
- **Sales**: product-sale transactions (`sales` + `salesItems`), linked to customer, employee (handled_by), and payment.
- **Job Orders**: a full service-ticket system — `joborder`, `service`, `serviceType`, `tickets`/`ticketType`, `assignedTicket`/`assignedEmployees` (technician assignment), `serviceOwnedItems` (customer's device/item left for service).
- Per-service-type detail tables: **build, cleaning, rent, repair, replacement, upgrade, reserve** — each service type has its own structured fields rather than a generic "notes" blob. This is the most mature part of the system for the tech-service use case.
- Returns are modeled on both sides: `salesLog` (return_qty/refund_amount, Returned/Refunded/Partial states) and `serviceReturn` (original_service_id → new_service_id, e.g. re-service under warranty).

### 1.4 Customer Management (CMS)
- Customers, customer groups, and an **inquiries** module (pre-sale/service lead tracking) with a status enum that includes Return/Refund as a category.

### 1.5 Payments
- Single payment record model shared by both Sales and Job Orders (`payment_type`: Service/Sales).
- Cash/Card/Online methods, VAT amount, discount amount, change amount.
- Refund linkage (`is_refund`, `related_payment_id`) — same table handles original payment and its refund.

### 1.6 Audit / Activity Logs
- `EmployeeLogs`, `ProductTransLogs`, `ServiceLogs`, and `orderLog` — cross-cutting logs referencing employee, product, order, and service entities. Frontend has an `auditlogs` module and per-record "logs" tabs on order/product views.

### 1.7 Auth
- JWT login/session; `AuthGuard` middleware gates the whole API in non-dev environments.

---

## 2. Gaps & Oversights

### 2.1 Authorization is a login gate, not RBAC (High priority)
`roles` is just `{role_id, name}` with no permission/scope fields, and no middleware anywhere checks `role_id` before allowing an action. Any authenticated user can hit any endpoint. For a business with cashiers, technicians, and admins, this means a cashier account can currently edit payroll data or delete products via the API. Also, `AuthGuard` is **fully bypassed in development mode**, which is fine for local dev but is a footgun if `NODE_ENV` is ever misconfigured in a real deployment.

**Needed**: a permissions/scopes model on `roles` (or a separate `permissions` table + join table) and route-level middleware that checks it — at minimum for destructive actions (delete/void payment, edit stock, manage employees).

### 2.2 Unimplemented employee-account update
`EmployeeRolesService.updateEmployeeAccount` is a stub that only logs the ID — editing an employee's linked user account (email, role reassignment, password reset) doesn't actually work yet.

### 2.3 No inventory reorder / low-stock alerting
Products track quantity buckets but there's no reorder-point/threshold field and no alerting logic. For a resale business, this is a core operational need — nobody wants to discover they're out of stock only at the POS screen.

### 2.4 No multi-location / warehouse model
Every table is single-location. If the business has more than one store/branch or a separate stockroom vs. sales floor, there's currently no way to represent that — stock, sales, and job orders all assume one physical site.

### 2.5 No document generation (invoices/receipts)
`order.delivery_receipt` exists for supplier purchase orders, but there's no customer-facing invoice or receipt generation (PDF/printable) for sales or job-order payments. A resale/service business needs a printed or emailed receipt at minimum for tax and customer trust reasons — right now that would have to be done outside the system.

### 2.6 No notification system
No system-wide alerting (low stock, job-order status change, payment due, ticket assigned to a technician). The only "notification" artifact found is a UI-only preferences form with no backend behind it. Technicians won't know a ticket was assigned to them except by checking the app manually.

### 2.7 Scaffolded-but-empty admin activity pages
`pages/admin/systems/activity/{attendance,chat,overview}.tsx` are empty files. Routes/nav likely reference them, meaning **attendance tracking and internal chat are advertised in the UI shell but don't exist** — worth deciding whether to build them or remove the dead links so users don't hit blank pages.

### 2.8 No reporting/analytics beyond basic dashboards
Only role-specific dashboards (admin, sales) exist; there's no export (CSV/Excel) or report builder (e.g., sales-by-period, technician productivity, inventory valuation, service turnaround time). For a service business, technician turnaround/SLA reporting is often the main management lever — currently unsupported.

### 2.9 No barcode/SKU scanning integration
Serial tracking exists (`serializeProduct.serial_code`) but there's no barcode field or scanner integration hook, which matters a lot for POS speed in a resale business.

### 2.10 Frontend route protection is thin
No `ProtectedRoute`/role-guard pattern was found on the frontend despite an `unauthorized.tsx` page existing — the intent is there but not wired up, meaning the same "gate exists but isn't enforced" pattern as the backend.

### 2.11 Incomplete filter UI
Several TODOs remain around "Command Dynamic Filter" for product/sales/serialize tables — filtering in list views is not fully built out, which matters once product/order volume grows.

---

## 3. Suggested Priority Order

1. **RBAC enforcement** (2.1) — security/correctness issue, blocks safe multi-employee rollout.
2. **Employee account update** (2.2) — currently broken CRUD.
3. **Low-stock alerts + receipt/invoice generation** (2.3, 2.5) — table-stakes for both business types going live.
4. **Notifications** (2.6) — needed once job orders are assigned to specific technicians in a real shop.
5. **Reporting** (2.8) — needed for the business owner to actually run the business day-to-day, not just record transactions.
6. Multi-location, barcode scanning, attendance/chat — longer-horizon, only if the target customer actually needs them (worth confirming before building).

---

## 3.5 UI Redesign Coverage ("HiveManage Redesign", Claude Design project `bf01deb6…`)

A full app redesign spec exists at claude.ai/design (`HiveManage Redesign.dc.html`). Screens covered: Sidebar (role-switchable: Admin/Sales/Tech), Dashboard, Products, Sales, Customers, Employees, Service, Payments, Orders, Suppliers, Reports, Audit Logs, Settings, Point of Sale, Unauthorized, plus generic Detail View / Create Form templates and modals (Sale, Job Order, Receipt, Employee Edit), and a Toast notification pattern.

This closes several **UI-facing** gaps from section 2 at the design level (implementation still required):
- **Low-stock alert banner** (2.3) — dashboard and Products list both have a dismissible danger-toned banner ("N product(s) at or below re-order level") linking to inventory. Note: still needs a `reorder_level` field on the product schema — the design assumes it exists.
- **Notifications** (2.6) — header has a bell icon with unread-dot + dropdown panel (`{{ notifications }}` list with title/time/tint). This is a UI shell only; still needs a backend notification model/feed.
- **Frontend route/role guarding** (2.10) — sidebar nav items are conditionally rendered per role (Admin/Sales/Tech via `isRoleAdmin`/`isRoleSales`/`isRoleTech` bindings), and a dedicated Unauthorized screen exists. This is the intended UI for RBAC but still depends on 2.1 (server-side permission model) being real — the design can visually hide a nav item, but only backend enforcement actually secures it.
- **Receipts** (2.5) — dedicated "Receipt Modal" section exists in the design.
- **Reports & Audit Logs** (2.8) — both now have first-class sidebar destinations and page templates, not just a bolted-on dashboard widget.
- **Attendance/chat empty pages** (2.7) — not present in the new design's sidebar (Systems: Employees & Accounts, Customers; Services & Sales: Sales/Service/Payments; Inventory: Products/Orders/Suppliers) — implies these were intentionally dropped rather than left as dead stubs. **Needs explicit confirmation from the business owner** before removing.
- **List filtering** (2.11) — Products list template includes a "Filter" control in its header bar.

Not yet clear from the design alone (to resolve in the grilling session): job-order/service ticket detail screens beyond the "Job Order Modal", multi-location support, barcode/SKU scanning UI, and how granular the Tech role's view differs from Sales/Admin beyond nav visibility.

---

## 4. Deployment Readiness Checklist

Check every box before treating this as production-ready for a real business (not just a demo).

### Security / Access Control
- [ ] Roles carry actual permissions/scopes (not just a name label) — (2.1)
- [ ] Every route that mutates data (create/update/delete, payments, stock) checks the caller's role/permission server-side — (2.1)
- [ ] `AuthGuard` bypass is impossible outside local dev (verify `NODE_ENV` can't accidentally be "development" in prod config/deploy scripts)
- [ ] Frontend hides/disables actions the current role can't perform, and a `ProtectedRoute`/role-guard actually redirects to `unauthorized.tsx` — (2.10)
- [ ] Default employee password (`123456789`) is forced to change on first login, not left as-is

### Core CRUD Correctness
- [ ] `EmployeeRolesService.updateEmployeeAccount` is implemented (currently a no-op stub) — (2.2)

### Inventory / Resale Operations
- [ ] Low-stock threshold field + alert exists so staff aren't surprised at the register — (2.3)
- [ ] Barcode/SKU field + scanner-friendly lookup for POS speed — (2.9)
- [ ] List-view filtering ("Command Dynamic Filter" TODOs) finished for product/sales/serialize tables — (2.11)

### Money / Compliance
- [ ] Printable or emailed invoice/receipt generation for sales and job-order payments — (2.5)
- [ ] VAT/discount math has been verified against at least one real transaction end-to-end

### Job Orders / Service Operations
- [ ] Technicians are notified when a ticket/job is assigned to them — (2.6)
- [ ] Service SLA/turnaround reporting exists, or is explicitly deferred (owners need this to run the business, not just record it) — (2.8)

### Frontend Completeness
- [ ] `pages/admin/systems/activity/{attendance,chat,overview}.tsx` are either built or removed from navigation — don't ship dead links to blank pages — (2.7)

### Multi-location (only if applicable to this customer)
- [ ] Confirm with the business whether they operate >1 location/warehouse before deciding this is out of scope — (2.4)

### General Production Hygiene (not covered in the earlier audit — worth confirming separately)
- [ ] Environment variables for prod (`JWT_SECRET`, `DATABASE_URL`, `UPLOAD_DIR`, `SERVER_PUBLIC_URL`) are set to real, non-default values, and secrets aren't committed
- [ ] Database backups configured for the self-hosted Postgres instance
- [ ] `npm test` / lint pass clean on the branch being deployed
- [ ] Migrations (`db:migrate`) have a rollback plan, and have been run against a staging copy of real data first
- [ ] File uploads (`storage.service.ts`, local disk `/uploads`) are on a volume that's actually backed up/persisted across deploys, not ephemeral container storage

---

*Based on a code inventory of the repository as of 2026-07-24. This reflects what's implemented in code, not the README's aspirational description (e.g., README mentions NestJS/Supabase; actual stack is plain Express + self-hosted Postgres). Re-verify each item against current code before treating a box as checkable — this snapshot will drift as the code changes.*
