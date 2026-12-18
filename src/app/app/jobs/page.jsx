import { requireUser } from "@/lib/auth";
import { isCancelled, listDocs } from "@/lib/data";
import { JobBoard } from "@/components/job-board";
import { PageHeader, fmtDate } from "@/components/ui";

export const metadata = { title: "Job board" };

export default async function Jobs() {
  const { org } = await requireUser();
  const cutoff = weekAgo();
  const jobs = (await listDocs(org.id, "invoice"))
    .filter((d) => !isCancelled(d))
    // Delivered jobs drop off the board after a week.
    .filter((d) => d.jobStatus !== "delivered" || +new Date(d.date) > cutoff)
    .map((d) => ({
      id: d.id,
      jobStatus: d.jobStatus,
      customer: d.customer.name,
      number: d.number,
      date: fmtDate(d.date),
      total: d.totals.total,
      lines: d.lines.map((l) => `${l.title}${l.sizeLabel ? ` ${l.sizeLabel}` : ""}${l.qty > 1 ? ` ×${l.qty}` : ""}`),
    }));

  return (
    <>
      <PageHeader title="Job board" sub="Every invoice is a job. Drag cards between columns as work moves along." />
      <JobBoard key={jobs.map((j) => j.id + j.jobStatus).join()} jobs={jobs} />
    </>
  );
}

const weekAgo = () => Date.now() - 7 * 864e5;
