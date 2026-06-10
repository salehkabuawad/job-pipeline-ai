"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Mail,
  Users,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EnrichedQueueItem, JobStatus } from "@/lib/types";

const MARK_ACTIONS: { status: JobStatus; label: string; className: string }[] =
  [
    {
      status: "applied",
      label: "Applied",
      className: "hover:bg-green-500/15 hover:text-green-400"
    },
    {
      status: "interview",
      label: "Interview",
      className: "hover:bg-blue-500/15 hover:text-blue-400"
    },
    {
      status: "offer",
      label: "Offer",
      className: "hover:bg-purple-500/15 hover:text-purple-400"
    },
    {
      status: "rejected",
      label: "Rejected",
      className: "hover:bg-red-500/15 hover:text-red-400"
    }
  ];

function fileUrl(p: string | null) {
  if (!p) return null;
  return "/api/file?path=" + encodeURIComponent(p);
}

export function QueueActions({ item }: { item: EnrichedQueueItem }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function open(url: string | null) {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  }

  function mark(status: JobStatus) {
    if (!item.fingerprint) {
      setError("No matching job record");
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/job-status", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fingerprint: item.fingerprint, status })
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Update failed");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => open(item.link)}>
          <ExternalLink /> Open Job
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!item.resumeExists}
          onClick={() => open(fileUrl(item.resumePath))}
        >
          <FileText /> Resume
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!item.coverLetterExists}
          onClick={() => open(fileUrl(item.coverLetterPath))}
        >
          <Mail /> Cover Letter
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!item.recruiterExists}
          onClick={() => open(fileUrl(item.recruiterPath))}
        >
          <Users /> Recruiter Notes
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : null}
        {MARK_ACTIONS.map((a) => (
          <Button
            key={a.status}
            size="sm"
            variant="outline"
            disabled={isPending || !item.fingerprint}
            className={a.className}
            onClick={() => mark(a.status)}
          >
            Mark {a.label}
          </Button>
        ))}
        {error ? (
          <span className="text-xs text-red-400">{error}</span>
        ) : null}
      </div>
    </div>
  );
}
