"use client";

import { useState, useTransition } from "react";
import { saveComments } from "./actions";

type Comments = {
  employee_comment: string | null;
  first_manager_comment: string | null;
  hrbp_comment: string | null;
  second_manager_comment: string | null;
} | null;

export default function CommentsSection({
  formId,
  comments,
  editableField,
}: {
  formId: string;
  comments: Comments;
  editableField: "employee_comment" | "first_manager_comment" | "hrbp_comment" | "second_manager_comment" | null;
}) {
  const [value, setValue] = useState(
    editableField ? comments?.[editableField] ?? "" : ""
  );
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const rows: { key: keyof NonNullable<Comments>; label: string }[] = [
    { key: "employee_comment", label: "İşçinin Şərhi" },
    { key: "first_manager_comment", label: "1-ci Rəhbərin Şərhi" },
    { key: "hrbp_comment", label: "HRBP Şərhi" },
    { key: "second_manager_comment", label: "2-ci Rəhbərin Şərhi" },
  ];

  function handleSave() {
    if (!editableField) return;
    setSaved(false);
    startTransition(async () => {
      await saveComments(formId, { [editableField]: value });
      setSaved(true);
    });
  }

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div key={row.key}>
          <label className="block text-xs font-medium text-slate-600 mb-1">{row.label}</label>
          {editableField === row.key ? (
            <>
              <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                rows={2}
                className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
              />
              <button
                onClick={handleSave}
                disabled={pending}
                className="mt-1 text-xs text-blue-600 font-medium hover:underline disabled:opacity-60"
              >
                {pending ? "Saxlanılır..." : saved ? "Saxlanıldı ✓" : "Saxla"}
              </button>
            </>
          ) : (
            <p className="text-sm text-slate-700 bg-slate-50 rounded-md px-3 py-2 min-h-[2.5rem]">
              {comments?.[row.key] || <span className="text-slate-400">—</span>}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
