import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { AutoRefresh } from "@/components/auto-refresh";
import { ScoreDistribution } from "@/components/charts/score-distribution";
import { readMetrics } from "@/lib/data";
import type { PipelineMetrics } from "@/lib/types";

export const dynamic = "force-dynamic";

const FIELDS: { key: keyof PipelineMetrics; label: string }[] = [
  { key: "jobsScraped", label: "Jobs Scraped" },
  { key: "jobsIncluded", label: "Jobs Included" },
  { key: "jobsSkipped", label: "Jobs Skipped" },
  { key: "cacheHits", label: "Cache Hits" },
  { key: "cacheMisses", label: "Cache Misses" },
  { key: "duplicatesSkipped", label: "Duplicates Skipped" },
  { key: "claudeRetries", label: "Claude Retries" },
  { key: "claudeFailures", label: "Claude Failures" }
];

const FAILURE_FIELDS: { key: keyof PipelineMetrics; label: string }[] = [
  { key: "rateLimitHits", label: "Rate Limit Hits" },
  { key: "timeouts", label: "Timeouts" },
  { key: "networkFailures", label: "Network Failures" },
  { key: "parseFailures", label: "Parse Failures" },
  { key: "validationFailures", label: "Validation Failures" }
];

export default function MetricsPage() {
  const metrics = readMetrics();
  const hasData = Object.keys(metrics).length > 0;

  const chartData = [
    { label: "Scraped", count: metrics.jobsScraped ?? 0 },
    { label: "Filtered", count: metrics.jobsAfterFiltering ?? 0 },
    { label: "Included", count: metrics.jobsIncluded ?? 0 },
    { label: "Skipped", count: metrics.jobsSkipped ?? 0 }
  ];

  return (
    <div>
      <AutoRefresh />
      <PageHeader
        title="Metrics"
        description={
          metrics.runDate
            ? "Latest run: " + new Date(metrics.runDate).toLocaleString()
            : "Pipeline run metrics."
        }
      />

      {!hasData ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No metrics found. Run the pipeline to generate{" "}
            <code className="text-foreground">
              output/pipeline-metrics.json
            </code>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {FIELDS.map((f) => (
              <Card key={f.key}>
                <CardContent className="p-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {f.label}
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {(metrics[f.key] as number) ?? 0}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Run Funnel</CardTitle>
              </CardHeader>
              <CardContent>
                <ScoreDistribution data={chartData} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reliability</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {FAILURE_FIELDS.map((f) => (
                  <div
                    key={f.key}
                    className="flex items-center justify-between border-b border-border/50 py-2 text-sm last:border-0"
                  >
                    <span className="text-muted-foreground">{f.label}</span>
                    <span className="tabular-nums">
                      {(metrics[f.key] as number) ?? 0}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <p className="text-xs text-muted-foreground">
            Note: the pipeline writes a single latest-run snapshot, so
            historical trends are unavailable until run history is persisted.
          </p>
        </div>
      )}
    </div>
  );
}
