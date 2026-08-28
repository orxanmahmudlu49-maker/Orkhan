"use client";

import { useTransition } from "react";
import { updateObjectiveScore, deleteObjective } from "./actions";
import { ACHIEVEMENT_SCALE, type Objective } from "@/lib/types";

export default function ObjectiveCard({
  objective,
  formId,
  canEdit,
}: {
  objective: Objective;
  formId: string;
  canEdit: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-900">{objective.objective_name}</p>
          {objective.metric && (
            <p className="text-xs text-slate-500 mt-0.5">{objective.metric}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">{objective.weight}%</span>
          {canEdit && (
            <button
              onClick={() => startTransition(() => deleteObjective(formId, objective.id))}
              className="text-xs text-red-500 hover:underline"
            >
              Sil
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {ACHIEVEMENT_SCALE.map((lvl) => (
          <button
            key={lvl.score}
            disabled={pending}
            onClick={() =>
              startTransition(() => updateObjectiveScore(formId, objective.id, lvl.score))
            }
            className={`text-xs rounded-full px-3 py-1 border transition ${
              objective.score === lvl.score
                ? "bg-blue-600 border-blue-600 text-white"
                : "border-slate-300 text-slate-600 hover:border-blue-300"
            }`}
          >
            {lvl.score} · {lvl.label}
          </button>
        ))}
      </div>
    </div>
  );
}
