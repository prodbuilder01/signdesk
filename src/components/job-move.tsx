"use client";

import { useTransition } from "react";
import { setJobStatus } from "@/app/actions";

const ORDER = ["new", "design", "printing", "fabrication", "ready", "delivered"];

export function JobMove({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  const i = ORDER.indexOf(status);
  return (
    <div className="mt-2 flex justify-between text-xs">
      {i > 0 ? <button disabled={pending} onClick={() => start(() => setJobStatus(id, ORDER[i - 1]))} className="text-slate-500 hover:text-slate-800">← {ORDER[i - 1]}</button> : <span />}
      {i < ORDER.length - 1 && <button disabled={pending} onClick={() => start(() => setJobStatus(id, ORDER[i + 1]))} className="font-medium text-brand-600 hover:text-brand-700">{ORDER[i + 1]} →</button>}
    </div>
  );
}
