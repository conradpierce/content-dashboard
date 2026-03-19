@AGENTS.md

# Content Dashboard

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **Components**: shadcn/ui (base-nova style, neutral base color, lucide icons)
- **Charts**: Recharts
- **Dates**: date-fns, react-day-picker (via shadcn calendar)
- **Theme**: Dark mode enforced globally via `dark` class on `<html>`

## Commands

- `npm run dev` — Start dev server (Turbopack)
- `npm run build` — Production build
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint
- `npx shadcn@latest add <component>` — Add a new shadcn/ui component

## Folder Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout (dark theme, sidebar, tooltip provider)
│   ├── page.tsx            # Home dashboard with section cards
│   ├── globals.css         # Tailwind + shadcn CSS variables
│   ├── api/analytics/      # API route handlers (server-side, keeps tokens hidden)
│   │   ├── posts/route.ts  # Proxy to Metricool /v2/analytics/posts/instagram
│   │   └── timelines/route.ts # Proxy to Metricool /v2/analytics/timelines
│   ├── instagram/page.tsx  # Instagram Manager section
│   ├── analytics/page.tsx  # Analytics section (Metricool-powered)
│   ├── calendar/page.tsx   # Content Calendar section
│   ├── competitors/page.tsx # Competitor Tracker section
│   └── news/page.tsx       # News Consolidator section
├── components/
│   ├── app-sidebar.tsx     # Main sidebar navigation
│   ├── page-header.tsx     # Shared page header with breadcrumb/title
│   ├── instagram/          # Instagram Manager components
│   ├── analytics/          # Analytics dashboard components
│   │   ├── analytics-dashboard.tsx  # Main client component (data fetching + state)
│   │   ├── summary-cards.tsx        # KPI metric cards
│   │   ├── impressions-chart.tsx    # Bar chart (recharts)
│   │   ├── followers-chart.tsx      # Line chart (recharts)
│   │   ├── top-posts.tsx            # Top posts list
│   │   └── date-range-picker.tsx    # Date range picker (calendar + popover)
│   └── ui/                 # shadcn/ui components (auto-generated)
├── hooks/
│   └── use-mobile.ts       # Mobile detection hook (from shadcn)
└── lib/
    ├── utils.ts            # cn() utility (from shadcn)
    ├── instagram-data.ts   # Instagram types + seed data
    └── analytics-data.ts   # Analytics types, sample data, brand config
```

## Component Conventions

- shadcn/ui components live in `src/components/ui/` — do not edit these directly; re-add with `npx shadcn@latest add --overwrite` if updates are needed.
- Custom components go in `src/components/`.
- All pages use `<PageHeader>` for consistent title/description layout.
- shadcn/ui v4 (base-nova) uses `render` prop instead of `asChild` for polymorphic components (e.g., `<SidebarMenuButton render={<Link href="..." />}>`).

## Important Decisions

- **Dark mode only**: The `dark` class is hardcoded on `<html>` in `layout.tsx`. No theme toggle exists — the app is always dark.
- **Static sidebar**: Sidebar navigation is defined in `app-sidebar.tsx` with a flat `navItems` array. Add new sections there.
- **All pages are Server Components** except `app-sidebar.tsx` (needs `usePathname`).
- **Import alias**: `@/*` maps to `./src/*`.

## Metricool API Integration

- **API token is server-side only** — stored in `.env.local`, accessed only in `app/api/` route handlers.
- API routes at `/api/analytics/posts` and `/api/analytics/timelines` proxy requests to Metricool, adding auth headers.
- The client-side dashboard fetches from these local API routes, never from Metricool directly.
- **Fallback to sample data**: If any Metricool API call fails, the dashboard renders sample data and shows a yellow "Using sample data" badge.
- Two brands configured: TX3 Funding (`blogId: 5267384`) and TX3 Markets (`blogId: 5701191`).
- Metricool v2 endpoints use `from`/`to` in ISO 8601 format, plus `userId` and `blogId` query params.
