import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { FORM_STATUS_LABELS, type Objective } from "@/lib/types";
import AddObjectiveForm from "./AddObjectiveForm";
import ObjectiveCard from "./ObjectiveCard";
import CommentsSection from "./CommentsSection";
import SignatureSection from "./SignatureSection";

const CATEGORIES = ["Self", "Department", "Sustainability (Company)"];

export default async function PerformanceFormPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const user = await getCurrentUser();

  const { data: form } = await supabase
    .from("performance_forms")
    .select("*, subject:subject_user_id(first_name,last_name,title)")
    .eq("id", id)
    .single();

  if (!form) notFound();

  const { data: objectives } = await supabase
    .from("objectives")
    .select("*")
    .eq("form_id", id)
    .order("created_at", { ascending: true });

  const { data: competencies } = await supabase
    .from("competencies")
    .select("*")
    .eq("form_id", id);

  const { data: comments } = await supabase
    .from("form_comments")
    .select("*")
    .eq("form_id", id)
    .maybeSingle();

  const isSubject = user!.id === form.subject_user_id;
  const isManager = user!.id === form.manager_id || user!.id === form.second_manager_id;
  const canEditObjectives = isSubject || isManager || user!.role === "admin";

  const editableCommentField = isSubject
    ? "employee_comment"
    : user!.id === form.manager_id
    ? "first_manager_comment"
    : user!.id === form.second_manager_id
    ? "second_manager_comment"
    : user!.role === "hrbp"
    ? "hrbp_comment"
    : null;

  const subject = Array.isArray(form.subject) ? form.subject[0] : form.subject;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          {subject?.first_name} {subject?.last_name} — Performans Forması
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {FORM_STATUS_LABELS[form.status as keyof typeof FORM_STATUS_LABELS]}
          {form.review_due_date ? ` · Son tarix: ${form.review_due_date}` : ""}
        </p>
      </div>

      {CATEGORIES.map((category) => {
        const items = (objectives ?? []).filter((o: Objective) => o.category === category);
        return (
          <section key={category}>
            <h2 className="text-sm font-semibold text-slate-700 mb-3">{category}</h2>
            <div className="space-y-3">
              {items.map((o: Objective) => (
                <ObjectiveCard key={o.id} objective={o} formId={id} canEdit={canEditObjectives} />
              ))}
              {items.length === 0 && (
                <p className="text-sm text-slate-400">Bu kateqoriyada hədəf yoxdur.</p>
              )}
              {canEditObjectives && <AddObjectiveForm formId={id} />}
            </div>
          </section>
        );
      })}

      {competencies && competencies.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Kompetensiyalar</h2>
          <div className="space-y-3">
            {competencies.map((c) => (
              <div key={c.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="text-sm font-medium text-slate-900">{c.name}</p>
                {c.description && (
                  <p className="text-xs text-slate-500 mt-1">{c.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Şərhlər</h2>
        <CommentsSection formId={id} comments={comments} editableField={editableCommentField} />
      </section>

      <section>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">İmza</h2>
        <SignatureSection formId={id} />
      </section>
    </div>
  );
}
