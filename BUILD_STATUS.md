# Z Console build status

## Phase 1

The workspace started without application files or repository instructions. The console uses React, TypeScript, Vite, React Router, Papa Parse and Motion for React. CSS tokens cover the warm palette, surfaces, typography, layout, interaction timing and reduced motion. The operator UI has one browser-local demo repository and a London calendar with GBP amounts recorded in integer pence.

| Route | Implemented workspace |
| --- | --- |
| `/` | Derived studio metrics, action list, shoots, revenue chart and sample research allowance |
| `/leads` | Search, filters, CSV mapping, validation and conflict review |
| `/leads/:id/:tab?` | Business facts, sourced evidence, editable strategy and drafts, send approval, suppression and activity |
| `/inbox/:id?` | Demo threads, unread status, reply drafts, simulated replies and record links |
| `/jobs`, `/jobs/:id` | Booking creation, list/board/calendar, filming details, production stages, agreement and payment outcomes |
| `/revenue` | Period totals, booked value, receipts, refunds, outstanding balances and CSV export |
| `/settings` | Agency configuration, package rules, sample availability, connections and demo reset |

Run `npm ci` and `npm run dev`. Use `npm run build` for a type check and production bundle. Run `npx playwright install chromium` and `npm test` for the browser journey. Set `BROWSER_PATH` to use a system Chromium.

## Later phases and adapter boundaries

- Operator, proposal and portal routes carry noindex metadata.
- The browser repository is the persistence adapter for synthetic state. Production needs validated API writes, tenant ownership, operator roles and MFA, audit, backups, idempotency and server-only secrets.
- Email uses local thread events and independent email suppression. A future mailbox adapter handles eligible sending, incoming events, delivery evidence and follow-up cancellation. The fixture drafting actions can be replaced by a research adapter that records source provenance and supports manual fallback.
- Booking dates are London wall-clock values. A future availability adapter must validate local times and reserve conflict-free slots. Booking records snapshot packages and deposit amounts. Stripe belongs behind a verified, idempotent server webhook.
- Authentication requires a real identity provider and server-side ownership checks. Private media requires authorized, expiring URLs. Agreements need versioned server records and signer association. Operator agreement acceptance currently records a demo outcome.

## Verification

The browser suite covers CSV mapping and conflict handling, fact/strategy/draft edits, approval, suppression, simulated replies, booking and stage edits, failed and recorded payments, revenue reconciliation, persistence and reset. It also checks keyboard navigation, touch refresh and its error state, chart controls, reduced motion, browser errors and overflow from 360px through 1440px. Overview screenshots for 390px, 768px and 1440px are in `previews/`.

## Phase 1 visual correction

The operator console now uses an inset spatial shell, smoked sidebar, champagne panels and a coral weekly overview based on existing lead and production records. Data-heavy panels use denser glass for readability. The mobile layout has an inset bottom bar and full-width edit sheets. The shared shell, panels, buttons, switches and sheets apply to the existing routes.

The previous renders were compared with the new desktop and mobile captures. The reference videos were unavailable in the workspace, so the redesign used the written direction and frame-by-frame comparison remains unverified. The `previews/` directory includes desktop, tablet and mobile overview captures, a desktop lead detail, a mobile edit sheet and a motion recording.

During this session, the development server runs on port 5173 inside the workspace. Open its tab in the shared browser. For a Windows checkout, run `npm ci` from the project directory that contains `package.json` and `package-lock.json`, then run `npm run dev` and open the URL printed by Vite in your browser.

## Phase 2

- `/proposal/:token` shows the saved client-facing introduction and three concepts, the current package configuration and photography example. The lead Strategy tab saves, previews and copies each proposal. Proposal content is scoped to the shared browser demo.
- Proposal checkout reviews a snapshot of packages, add-ons, prices, filming details and versioned terms before typed demo acceptance. Slots use London wall-clock time and a conservative one-booking-per-filming-day demo rule. Success writes one booking and its deposit together. Pending, failure and cancellation never create a paid booking.
- `/portal/access` recovers completed local orders by synthetic `.example` email. `/portal/:id` and its `project`, `messages` and `files` tabs show the selected account’s demo projects. A returning address reuses its demo account. Authentication is simulated and access checks are UI scoping only.
- Operator job detail shows client questionnaires, replies, shared sample media and delivery reviews. Each publication supports one decision and revision requests are capped by the purchased package. Agreement records are downloadable. Revenue includes snapshotted add-ons.
- Demo writes use the Web Locks API where supported to serialize same-origin tab updates. State and checkout recovery are browser-local. Reset clears synthetic orders, accounts and the current tab’s demo session.

Production still needs server-side ownership on every read and write, proposal expiry and revocation, conflict-safe slot reservations, signed private media URLs, and versioned acceptance records with document hashes and server timestamps. Stripe must confirm payment through a verified webhook with durable idempotency and transactional booking creation. No real account, signature, payment or media integrations are connected. Proposal and portal routes inherit noindex metadata.

## Marketing site removal

The public marketing entry, its 3D assets, preview captures, and dedicated tests were removed. The application retains the operator console, proposal views, client portal, and its existing Motion dependency.

## Illustrated marketing site

The new `/studio/` entry uses React and the existing Motion dependency, with an original editorial illustration, services, selectable illustrated campaign concepts, packages from shared configuration, a local downloadable brief, and FAQs. The marketing page has no camera or scroll-pinning sequence. The operator console and client portal remain separate entries and workflows. The public brand still comes from shared configuration and falls back to the descriptive “Content Production” label. The preview remains noindex. Live enquiries depend on configured contact details.
