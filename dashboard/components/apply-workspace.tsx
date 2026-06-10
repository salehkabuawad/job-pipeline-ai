"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  Users,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { TextPreview } from "@/components/text-preview";
import type { ApplyWorkspaceItem } from "@/lib/types";

interface WorkspaceData {
  queue: ApplyWorkspaceItem[];
  total: number;
  appliedCount: number;
  allComplete: boolean;
  remainingJobs: number;
}

function fileUrl(p: string | null) {
  if (!p) return null;
  return "/api/file?path=" + encodeURIComponent(p);
}

function firstOpenIndex(queue: ApplyWorkspaceItem[]): number {
  const idx = queue.findIndex((q) => q.status !== "applied");
  return idx === -1 ? 0 : idx;
}

export function ApplyWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState<WorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [generating, setGenerating] = useState(false);

  const fetchWorkspace = useCallback(async () => {
    const res = await fetch("/api/apply");
    if (!res.ok) throw new Error("Failed to load application workspace");
    return (await res.json()) as WorkspaceData;
  }, []);

  const load = useCallback(
    async (preferredIndex?: number) => {
      setLoading(true);
      setError(null);
      try {
        const json = await fetchWorkspace();
        setData(json);

        const fromUrl = Number(searchParams.get("i"));
        const urlIndex =
          Number.isFinite(fromUrl) && fromUrl >= 1
            ? Math.min(fromUrl - 1, Math.max(json.queue.length - 1, 0))
            : null;

        setIndex(
          preferredIndex ??
            urlIndex ??
            firstOpenIndex(json.queue)
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : "Load failed");
      } finally {
        setLoading(false);
      }
    },
    [fetchWorkspace, searchParams]
  );

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = data?.queue[index] ?? null;

  const syncUrl = useCallback(
    (i: number) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("i", String(i + 1));
      router.replace("/apply?" + params.toString(), { scroll: false });
    },
    [router, searchParams]
  );

  const goTo = useCallback(
    (i: number) => {
      if (!data?.queue.length) return;
      const next = Math.max(0, Math.min(i, data.queue.length - 1));
      setIndex(next);
      syncUrl(next);
    },
    [data?.queue.length, syncUrl]
  );

  const open = (url: string | null) => {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  const markApplied = () => {
    if (!current?.fingerprint) {
      setActionError("No matching job record — cannot persist status");
      return;
    }
    setActionError(null);
    startTransition(async () => {
      const res = await fetch("/api/job-status", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fingerprint: current.fingerprint,
          status: "applied"
        })
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setActionError(body.error || "Failed to mark applied");
        return;
      }

      const refreshed = await fetchWorkspace();
      setData(refreshed);

      const allDone =
        refreshed.queue.length > 0 &&
        refreshed.queue.every(
          (q: ApplyWorkspaceItem) => q.status === "applied"
        );

      if (allDone) {
        setIndex(0);
        syncUrl(0);
        return;
      }

      const nextIdx = Math.min(index + 1, refreshed.queue.length - 1);
      setIndex(nextIdx);
      syncUrl(nextIdx);
    });
  };

  const generateNext = async () => {
    setGenerating(true);
    setActionError(null);
    try {
      const res = await fetch("/api/generate-next-queue", { method: "POST" });
      const body = await res.json();
      if (!res.ok) {
        setActionError(body.error || "Could not generate next queue");
        return;
      }
      await load(0);
      router.replace("/apply?i=1", { scroll: false });
    } finally {
      setGenerating(false);
    }
  };

  const progressLabel = useMemo(() => {
    if (!data?.total) return "";
    return `Application ${index + 1} of ${data.total}`;
  }, [data?.total, index]);

  if (loading && !data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading application workspace…
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-red-400">
          {error}
        </CardContent>
      </Card>
    );
  }

  if (!data?.queue.length) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          No application queue found. Run the pipeline to generate{" "}
          <code className="text-foreground">output/today.json</code>.
        </CardContent>
      </Card>
    );
  }

  if (data.allComplete) {
    return (
      <Card className="mx-auto max-w-xl border-green-500/20">
        <CardContent className="space-y-6 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500/15 text-green-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <p className="text-lg font-semibold">Top 10 Completed</p>
            <p className="text-sm text-muted-foreground">
              All jobs in today&apos;s queue are marked applied.
            </p>
          </div>
          <div className="rounded-lg border border-border/70 bg-secondary/30 px-6 py-5 text-sm">
            <p className="font-medium">Would you like the next 10 jobs?</p>
            {data.remainingJobs > 0 ? (
              <p className="mt-1 text-muted-foreground">
                {data.remainingJobs} eligible jobs available in the database.
              </p>
            ) : (
              <p className="mt-1 text-muted-foreground">
                No more eligible jobs in the database.
              </p>
            )}
          </div>
          <Button
            disabled={generating || data.remainingJobs === 0}
            onClick={generateNext}
            className="gap-2 px-6"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Generate Next Queue
          </Button>
          {actionError ? (
            <p className="text-xs text-red-400">{actionError}</p>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  if (!current) return null;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Application Workspace
          </p>
          <p className="text-lg font-semibold tabular-nums">{progressLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={index >= data.queue.length - 1}
            onClick={() => goTo(index + 1)}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="text-xl">{current.title}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {current.company}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-indigo-500/15 px-2.5 py-1 text-sm font-semibold tabular-nums text-indigo-300">
                {current.score}%
              </span>
              <StatusBadge status={current.status} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border/50 pt-4">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => open(current.link)}
            >
              <ExternalLink /> Open Job Posting
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!current.resumeExists}
              onClick={() => open(fileUrl(current.resumePath))}
            >
              <FileText /> Open Resume
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!current.coverLetterExists}
              onClick={() => open(fileUrl(current.coverLetterPath))}
            >
              <Mail /> Open Cover Letter
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!current.recruiterExists}
              onClick={() => open(fileUrl(current.recruiterPath))}
            >
              <Users /> Open Recruiter Notes
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <TextPreview
            title="Job Description Summary"
            content={current.jobSummary}
            emptyLabel="No summary available."
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <TextPreview
              title="Resume Preview"
              content={current.resumePreview}
              emptyLabel="Resume not generated yet."
            />
            <TextPreview
              title="Cover Letter Preview"
              content={current.coverLetterPreview}
              emptyLabel="Cover letter not generated yet."
            />
            <TextPreview
              title="Recruiter Notes Preview"
              content={current.recruiterPreview}
              emptyLabel="Recruiter notes not generated yet."
            />
          </div>

          <div className="flex flex-col items-stretch gap-3 border-t border-border/50 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-muted-foreground">
              Step 2 — Mark this application as submitted, then continue to the
              next job automatically.
            </div>
            <Button
              disabled={isPending || current.status === "applied"}
              onClick={markApplied}
              className="gap-2 bg-green-600 px-6 text-white hover:bg-green-600/90"
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {current.status === "applied" ? "Already Applied" : "Mark Applied"}
            </Button>
          </div>
          {actionError ? (
            <p className="text-xs text-red-400">{actionError}</p>
          ) : null}
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        {data.appliedCount} of {data.total} applied in today&apos;s queue
      </p>
    </div>
  );
}
