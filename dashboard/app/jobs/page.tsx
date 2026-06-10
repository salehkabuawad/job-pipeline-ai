import { PageHeader } from "@/components/page-header";
import { AutoRefresh } from "@/components/auto-refresh";
import { JobsTable } from "@/components/jobs-table";
import { readJobRecords } from "@/lib/data";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  const jobs = readJobRecords();

  return (
    <div>
      <AutoRefresh />
      <PageHeader
        title="Job Explorer"
        description="All scored jobs from the persistent database."
      />
      <JobsTable jobs={jobs} />
    </div>
  );
}
