"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { JOB_STATUSES, type JobRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

function fmtDate(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

const inputClass =
  "h-9 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring";

export function JobsTable({ jobs }: { jobs: JobRecord[] }) {
  const [search, setSearch] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState("");
  const [minScore, setMinScore] = useState(0);

  const filtered = useMemo(() => {
    return jobs
      .filter((j) => {
        if (minScore && j.score < minScore) return false;
        if (status && j.status !== status) return false;
        if (
          company &&
          !j.company?.toLowerCase().includes(company.toLowerCase())
        )
          return false;
        if (search) {
          const q = search.toLowerCase();
          const hay = (j.title + " " + j.company).toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.score - a.score);
  }, [jobs, search, company, status, minScore]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className={cn(inputClass, "w-56 pl-8")}
            placeholder="Search title or company"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <input
          className={cn(inputClass, "w-44")}
          placeholder="Filter company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
        <select
          className={inputClass}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/-/g, " ")}
            </option>
          ))}
        </select>
        <select
          className={inputClass}
          value={minScore}
          onChange={(e) => setMinScore(Number(e.target.value))}
        >
          <option value={0}>Any score</option>
          <option value={70}>70+</option>
          <option value={80}>80+</option>
          <option value={90}>90+</option>
        </select>
        <span className="ml-auto text-sm text-muted-foreground">
          {filtered.length} of {jobs.length}
        </span>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Company</TableHead>
              <TableHead className="text-right">Score</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Seen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((j) => (
              <TableRow key={j.fingerprint}>
                <TableCell className="font-medium">
                  <Link
                    href={"/jobs/" + j.fingerprint}
                    className="hover:text-foreground hover:underline"
                  >
                    {j.title}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {j.company}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {j.score}
                </TableCell>
                <TableCell>
                  <StatusBadge status={j.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {fmtDate(j.lastSeen)}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-10 text-center text-muted-foreground"
                >
                  No jobs match your filters.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
