# Finora · Personal Finance Workspace

[![Download the complete source](https://img.shields.io/badge/Download-Complete_Source_Code-111111?style=flat-square&logo=github)](https://github.com/jawadcraft/finora-finance-dashboard-template/archive/refs/heads/main.zip)
Prefer to browse the code? [Open the repository](https://github.com/jawadcraft/finora-finance-dashboard-template).
> **Full documentation:** [docs.jawadiftikhar.com/docs/finora.html](https://docs.jawadiftikhar.com/docs/finora.html) - setup, customisation, deployment and connecting real data.

A premium, local-first finance dashboard built with Next.js (App Router), TypeScript,
vanilla CSS, Zustand, React Hook Form + Zod and Recharts.

**Live demo:** https://finora.jawadiftikhar.com/
**Source / download:** https://github.com/jawadcraft/finora-finance-dashboard-template

> **Demo data only.** Finora is a frontend demo. It does not connect to banks, brokerages,
> payment providers or live market feeds. All sample values live in your browser.

Built by **Jawad Iftikhar** · https://www.jawadiftikhar.com

## Free to download & customize

Finora is a free, open-source finance dashboard template. You can download it, fork it, rebrand it and use it as the starting point for your own product.

Need a fully customized dashboard, premium design, or a version with real integrations? I’m available for hire:

- **Contact:** https://www.jawadiftikhar.com#contact
- **Email:** hello@jawadiftikhar.com
- **WhatsApp:** +92 307 698 7496 · https://wa.me/923076987496
- **All projects:** https://www.jawadiftikhar.com/projects

## Design language

Finora uses a botanical editorial system rather than a generic SaaS dashboard:

- **Palette** — sage paper (`#EEF1E9`), porcelain surfaces, deep forest ink (`#14201A`),
  chartreuse highlight (`#D8F26B`), terracotta and moss chart accents.
- **Typography** — Fraunces for display headings, DM Sans for UI text and tabular figures.
- **Shape** — 20px cards, 14px controls, thin ink borders and restrained shadows.
- **Layout** — flush light navigation rail, utility header, and balanced two-card dashboard rows. Widget and card grids are intentionally arranged in complete rows so no breakpoint leaves a single orphan card.
- **Interactions** — bottom search sheet (45vh / 100vh), right-side notification and account sheets, command palette and keyboard-first controls.
- **Dark mode** — a full deep-botanical theme driven by CSS variables.

The design rationale is documented in [`DESIGN.md`](./DESIGN.md). Tokens and semantic styles
live in `src/styles/base.css` and `src/styles/components.css`. There is no Tailwind
dependency; all styling is plain CSS.

## Features

- Dashboard with customizable, reorderable widgets, balance card, bank card, gauge, charts,
  recent transactions, goals, accounts, spending and quick actions.
- Accounts, account details, transfers, credit cards, cash and investment cash.
- Transactions with search, advanced filters, sorting, pagination, bulk actions, details,
  validated add/edit forms, CSV import/export and print/PDF export.
- Budgets (monthly and yearly), progress, alerts and budget-vs-actual comparisons.
- Income sources, recurring income, income analytics and history.
- Expense categories, recurring bills, merchant insights and exportable reports.
- Analytics with custom date ranges, income/expense, cash flow, net worth and monthly tables.
- Investments with allocation, performance, holdings, watchlist and asset detail pages.
- Savings goals, emergency-fund runway, contributions and completion tracking.
- Bills and subscriptions with payment/undo, reminders and a due-date calendar.
- Notifications, financial calendar, global search, insights, activity history, profile,
  preferences, security, notification settings, connected accounts and help center.
- Auth screens, a branded 404 and an error boundary.

## Architecture

```text
src/
  app/                  App Router routes, metadata, SEO files, error/404
  components/
    finance/            Money, icons, gauge, sparkline, chart tooltip, stat cards
    layout/             App shell, sidebar, header, command palette, sheets, brand
    ui/                 Reusable primitives (buttons, cards, tables, overlays…)
  features/             Feature modules by domain (dashboard, transactions, accounts…)
  hooks/                Focus trap, local storage, formatters, theme detection
  lib/                  Types, seed data, selectors, formatting, CSV, navigation, site links
  store/                Zustand finance store (persisted) and UI store
  styles/               Plain-CSS foundation and semantic design system
```

### State and persistence

`src/store/finance-store.ts` is the single source of financial truth. Account balances are
**derived** from each account's opening balance plus its transactions, so creating, editing or
deleting a transaction keeps balances, budgets and analytics consistent automatically.

Persisted key: `finora-finance` (localStorage). Supporting demo keys:

- `finora-notification-settings`
- `finora-connected-accounts`

Use **Preferences → Reset demo workspace** to restore the seed data.

## SEO, accessibility and performance

- Metadata templates, Open Graph image, JSON-LD, sitemap, robots and web manifest.
- No-index metadata for auth, settings, search and personal routes.
- Semantic landmarks, skip link, focus trapping for overlays, labeled form controls,
  keyboard-friendly controls, reduced-motion support and accessible chart layers.
- Self-hosted subset fonts, package-import optimization, CSS-only mini charts above the fold,
  lazy-loadable overlays and a static GitHub Pages export.
- Responsive from 360px upward with no horizontal overflow.

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # strict TypeScript
npm run build      # production build
npm start
```

Set `NEXT_PUBLIC_SITE_URL` before building a deployed version so metadata, the sitemap and
robots.txt use the real origin. It defaults to `http://localhost:3000` for local development.

## Deploying to GitHub Pages

The app is fully static-export compatible:

```bash
# Windows PowerShell
$env:GITHUB_PAGES="true"
$env:NEXT_PUBLIC_SITE_URL="https://finora.jawadiftikhar.com"
npm run build
# static output is in ./out
```

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the static export and
publishes it with GitHub Pages. Enable **Settings → Pages → Source: GitHub Actions** if it is
not already enabled.

## Honest limitations

- Authentication is a UI demo; there is no server session or credential verification.
- CSV import and file exports run entirely in the browser.
- PDF export uses the browser print dialog (“Save as PDF”).
- Investment prices are sample values you enter yourself.
- Connected institutions are labels, not real integrations.

## License

MIT © [Jawad Iftikhar](https://www.jawadiftikhar.com)

---

## License and asset ownership

The source code is MIT licensed - see [LICENSE](LICENSE).

All custom resources - imagery, brand marks, editorial content and other original assets - are the property of Finora and are licensed by [Jawad Iftikhar](https://www.jawadiftikhar.com). They are not covered by the MIT license and may not be reused without written permission.
