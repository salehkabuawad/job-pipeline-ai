# Job Pipeline AI — Dashboard

A local, read-mostly dashboard for the Job Pipeline AI. It reads directly from
the pipeline's existing JSON output files — **no database, no auth, no SaaS**.
The only write it performs is updating job `status` in `output/jobs-db.json`
when you mark a job from the UI.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui-style
components + Lucide icons + Recharts**, in a professional dark theme.

## Data sources

The dashboard lives at `<pipeline-repo>/dashboard` and reads from
`<pipeline-repo>/output`:

| File | Used for |
| --- | --- |
| `output/jobs-db.json` | Job records, scores, statuses (dashboard, jobs, applications) |
| `output/today.json` | Today's application queue |
| `output/pipeline-metrics.json` | Latest-run metrics |
| `output/pipeline-results.json` | Raw scored results (available to APIs) |
| `output/applications/*` | Generated resumes / cover letters / recruiter notes |

Paths are resolved relative to the parent repo automatically. To point the
dashboard at a different location, set either env var before running:

```bash
PIPELINE_REPO_ROOT=/abs/path/to/job-pipeline   # parent containing output/
# or, more directly:
PIPELINE_OUTPUT_DIR=/abs/path/to/output
```

## Folder structure

```
dashboard/
├── app/
│   ├── layout.tsx              # Shell + sidebar nav (dark mode)
│   ├── globals.css             # Tailwind + theme tokens
│   ├── page.tsx                # /            Dashboard (cards + charts)
│   ├── apply/page.tsx          # /apply       Focused application workspace
│   ├── queue/page.tsx          # /queue       Today's queue + status actions
│   ├── jobs/page.tsx           # /jobs        Job explorer (filter/search/sort)
│   ├── applications/page.tsx   # /applications Grouped by stage + counts
│   ├── metrics/page.tsx        # /metrics     Pipeline run metrics + charts
│   └── api/
│       ├── jobs/route.ts        # GET   all job records
│       ├── apply/route.ts         # GET   workspace data + file previews
│       ├── generate-next-queue/route.ts  # POST  write next today.json batch
│       ├── queue/route.ts       # GET   enriched today.json queue
│       ├── metrics/route.ts     # GET   pipeline metrics
│       ├── job-status/route.ts  # PATCH update status in jobs-db.json
│       └── file/route.ts        # GET   safely serve a packet file
├── components/
│   ├── ui/                     # shadcn-style primitives (card, button, badge, table)
│   ├── charts/                 # Recharts status + score distribution
│   ├── nav.tsx, page-header.tsx, stat-card.tsx, status-badge.tsx
│   ├── auto-refresh.tsx        # client-side 30s refresh
│   ├── queue-actions.tsx       # open + mark-status buttons
│   └── jobs-table.tsx          # filterable/sortable table
└── lib/
    ├── paths.ts                # output paths + traversal-safe resolver
    ├── types.ts                # shared types + status enum
    ├── data.ts                 # readers + queue/db matching
    └── mutations.ts            # atomic jobs-db.json status writes
```

## Setup

```bash
cd dashboard
npm install
```

## Run

```bash
npm run dev
```

Then open http://localhost:3000.

Other scripts:

```bash
npm run build      # production build
npm start          # serve the production build
npm run typecheck  # tsc --noEmit
```

## Pages

- **`/` Dashboard** — Total / Applied / Interviews / Offers / Rejected cards,
  plus Cache Hits, Cache Misses, Duplicates Skipped, Jobs Scored, Last Run.
  Charts: status distribution (donut) and score distribution (histogram).
- **`/apply` Application Workspace** — One job at a time with title, company,
  score, status, job summary, resume/cover letter/recruiter previews, open
  buttons, **Mark Applied** (persists to `jobs-db.json` and auto-advances),
  Previous/Next navigation, and a completion screen with **Generate Next Queue**
  when all 10 are applied (writes a new `today.json` from eligible jobs in
  `jobs-db.json` — no pipeline changes).
- **`/queue` Today's Queue** — Each item shows position, score, title, company,
  status, and buttons: Open Job, Open Resume, Open Cover Letter, Open Recruiter
  Notes, and Mark Applied / Interview / Offer / Rejected (persisted).
- **`/jobs` Job Explorer** — Table (Title, Company, Score, Status, Last Seen)
  with search, company filter, status filter, score filter, sorted by score
  descending.
- **`/applications`** — Jobs grouped by Applied / Interview / Offer / Rejected
  with counts.
- **`/metrics`** — Jobs Scraped/Included/Skipped, Cache Hits/Misses, Duplicates
  Skipped, Claude Retries/Failures, plus a reliability breakdown and run funnel.

## Status colors

Applied = green · Interview = blue · Offer = purple · Rejected = red ·
Queued = yellow · New = gray (also: packet-generated = cyan, applying = orange).

## How status updates work

`today.json` does not store a fingerprint, so the queue matches its items to
`jobs-db.json` records by normalized **title + company** (with a safe fallback
to company when a company has exactly one record). When matched, the "Mark…"
buttons PATCH `/api/job-status`, which updates the record's `status` in
`output/jobs-db.json` via an atomic temp-file write. If the queue and database
come from different pipeline runs, some queue items may not resolve to a record
(their Mark buttons stay disabled) until the pipeline regenerates both files in
the same run.

## Auto-refresh

Every page re-fetches server data every 30 seconds so it stays current while the
pipeline runs.

## Notes

- This is a read-only layer over the pipeline output; it never modifies pipeline
  code and only writes the `status` field in `jobs-db.json`.
- `pipeline-metrics.json` is a single latest-run snapshot, so historical trend
  charts are unavailable until run history is persisted by the pipeline.
```
