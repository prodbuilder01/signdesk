"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, TouchSensor, closestCorners, useDraggable, useDroppable,
  useSensor, useSensors,
} from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import { toast } from "sonner";
import { setJobStatus } from "@/app/actions";
import { JOB_STATUSES } from "@/lib/jobs";
import { formatINR } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui";

const LABEL = { new: "New", design: "Design", printing: "Printing", ready: "Ready", delivered: "Delivered" };

/**
 * Kanban job board. `jobs` = [{ id, jobStatus, customer, number, date, lines: [string], total }]
 * Cards move instantly on drop; the change is saved in the background and rolled back if it fails.
 */
export function JobBoard({ jobs: initial }) {
  const [jobs, setJobs] = useState(initial);
  const [activeId, setActiveId] = useState(null);
  const [, start] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), // a click still opens the job
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }), // long-press to drag on phones
    useSensor(KeyboardSensor),
  );
  const active = jobs.find((j) => j.id === activeId);

  /** Move a job optimistically; roll back on failure. Returns true when saved. */
  function move(job, to, from) {
    setJobs((js) => js.map((j) => (j.id === job.id ? { ...j, jobStatus: to } : j)));
    return new Promise((resolve) =>
      start(async () => {
        try {
          await setJobStatus(job.id, to);
          resolve(true);
        } catch {
          setJobs((js) => js.map((j) => (j.id === job.id ? { ...j, jobStatus: from } : j)));
          toast.error("Couldn't move that job — please try again");
          resolve(false);
        }
      }),
    );
  }

  async function onDragEnd({ active, over }) {
    setActiveId(null);
    if (!over) return;
    const to = String(over.id);
    const job = jobs.find((j) => j.id === active.id);
    if (!job || job.jobStatus === to) return;
    const from = job.jobStatus;
    if (await move(job, to, from)) {
      // Actionable confirmation: lets people undo an accidental drop (HIG › Drag and drop).
      toast(`${job.customer} moved to ${LABEL[to]}`, {
        id: `job-${job.id}`,
        duration: 5000,
        action: { label: "Undo", onClick: () => move(job, from, to) },
      });
    }
  }

  return (
    <DndContext
      id="job-board" // stable id so server and browser HTML match (avoids hydration warning)
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={({ active }) => setActiveId(active.id)}
      onDragCancel={() => setActiveId(null)}
      onDragEnd={onDragEnd}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) => `Picked up job ${jobs.find((j) => j.id === active.id)?.number}`,
          onDragOver: ({ over }) => (over ? `Over ${LABEL[over.id]}` : "Not over a column"),
          onDragEnd: ({ over }) => (over ? `Moved to ${LABEL[over.id]}` : "Dropped"),
          onDragCancel: () => "Move cancelled",
        },
      }}
    >
      <div className="-mx-4 overflow-x-auto px-4 pb-4 lg:mx-0 lg:px-0">
        <div className="grid min-w-[920px] grid-cols-5 gap-3">
          {JOB_STATUSES.map((s) => (
            <Column key={s} status={s} jobs={jobs.filter((j) => j.jobStatus === s)} dragging={!!activeId} />
          ))}
        </div>
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
        {active ? <JobCard job={active} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}

function Column({ status, jobs, dragging }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      aria-label={`${LABEL[status]} column`}
      className={cn(
        "flex min-h-72 flex-col rounded-xl bg-muted/60 p-2 ring-2 ring-transparent ring-inset transition-all duration-150",
        dragging && "ring-border",
        isOver && "bg-primary/5 ring-primary/40",
      )}
    >
      <h2 className="flex items-center justify-between px-1.5 pt-1 pb-2.5">
        <StatusBadge status={status} />
        <span className="text-xs font-medium text-muted-foreground tabular-nums">{jobs.length}</span>
      </h2>
      <div className="flex flex-1 flex-col gap-2">
        {jobs.map((j) => <DraggableJob key={j.id} job={j} />)}
        {jobs.length === 0 && (
          <p className={cn("flex flex-1 items-start justify-center rounded-lg px-1.5 py-6 text-center text-xs text-muted-foreground", isOver && "border border-dashed border-primary/40")}>
            {isOver ? "Drop here" : "Empty"}
          </p>
        )}
      </div>
    </section>
  );
}

function DraggableJob({ job }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: job.id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      aria-label={`${job.customer}, ${job.number}, ${LABEL[job.jobStatus]}. Drag or press Space to move.`}
      className={cn("touch-none rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50", isDragging && "opacity-30")}
    >
      <JobCard job={job} />
    </div>
  );
}

function JobCard({ job, overlay }) {
  return (
    <div
      className={cn(
        "group cursor-grab rounded-xl border bg-card p-3 text-sm shadow-xs transition-shadow hover:shadow-sm active:cursor-grabbing",
        overlay && "rotate-2 cursor-grabbing shadow-xl ring-1 ring-primary/20",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/app/documents/${job.id}`}
          className="-my-2.5 flex min-h-11 min-w-0 items-center truncate font-medium hover:underline md:my-0 md:block md:min-h-0"
          draggable={false}
        >
          {job.customer}
        </Link>
        <GripVertical className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" aria-hidden />
      </div>
      <p className="text-xs text-muted-foreground">{job.number} · {job.date}</p>
      {job.lines.length > 0 && (
        <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
          {job.lines.slice(0, 3).map((l, i) => <li key={i} className="truncate">• {l}</li>)}
          {job.lines.length > 3 && <li>+{job.lines.length - 3} more</li>}
        </ul>
      )}
      <p className="mt-2 border-t pt-2 text-xs font-medium tabular-nums">{formatINR(job.total)}</p>
    </div>
  );
}
