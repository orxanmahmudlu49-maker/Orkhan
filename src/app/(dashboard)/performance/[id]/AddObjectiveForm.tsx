"use client";

import { useState, useTransition } from "react";
import { addObjective } from "./actions";

const CATEGORIES = ["Self", "Department", "Sustainability (Company)"];

export default function AddObjectiveForm({ formId }: { formId: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);

    startTransition(async () => {
      const res = await addObjective(formId, {
        category: String(fd.get("category")),
        objective_name: String(fd.get("objective_name")),
        metric: String(fd.get("metric") ?? ""),
        weight: Number(fd.get("weight") ?? 0),
        start_date: String(fd.get("start_date") ?? ""),
        due_date: String(fd.get("due_date") ?? ""),
        measure: String(fd.get("measure") ?? ""),
        goal_baseline: String(fd.get("goal_baseline") ?? ""),
      });

      if (res?.error) {
        setError(res.error);
      } else {
        setOpen(false);
        e.currentTarget.reset();
      }
    });
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-sm text-blue-600 font-medium hover:underline"
      >
        + Hədəf əlavə et
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3"
    >
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Kateqoriya</label>
          <select name="category" className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm">
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Çəki (%)</label>
          <input
            name="weight"
            type="number"
            min={0}
            max={100}
            step="0.1"
            required
            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Hədəf adı</label>
        <input
          name="objective_name"
          required
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Metrik / Təsvir</label>
        <textarea
          name="metric"
          rows={2}
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Ölçü vahidi</label>
          <input name="measure" placeholder="məs. %, kg, ədəd" className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Başlanğıc tarixi</label>
          <input name="start_date" type="date" className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Son tarix</label>
          <input name="due_date" type="date" className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
        </div>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-blue-600 text-white text-sm px-3 py-1.5 hover:bg-blue-700 disabled:opacity-60"
        >
          {pending ? "Saxlanılır..." : "Saxla"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md text-sm px-3 py-1.5 text-slate-600 hover:bg-slate-100"
        >
          Ləğv et
        </button>
      </div>
    </form>
  );
}
