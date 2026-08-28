"use client";

import { useState, useTransition } from "react";
import { signForm } from "./actions";

export default function SignatureSection({ formId }: { formId: string }) {
  const [note, setNote] = useState("");
  const [score, setScore] = useState("");
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2">
        İmzalandı ✓
      </p>
    );
  }

  return (
    <div className="space-y-3 max-w-md">
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Yekun qiymətləndirmə balı</label>
        <input
          type="number"
          step="0.1"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Qeyd</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
      </div>
      <button
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await signForm(formId, score ? Number(score) : null, note);
            setDone(true);
          })
        }
        className="rounded-md bg-blue-600 text-white text-sm px-4 py-2 hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? "İmzalanır..." : "İmzala"}
      </button>
    </div>
  );
}
