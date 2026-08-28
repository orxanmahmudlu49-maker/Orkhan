"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { ACHIEVEMENT_SCALE } from "@/lib/types";

export async function addObjective(formId: string, data: {
  category: string;
  objective_name: string;
  metric: string;
  weight: number;
  start_date: string;
  due_date: string;
  measure: string;
  goal_baseline: string;
}) {
  const supabase = await createClient();

  const { data: objective, error } = await supabase
    .from("objectives")
    .insert({
      form_id: formId,
      category: data.category,
      objective_name: data.objective_name,
      metric: data.metric,
      weight: data.weight,
      start_date: data.start_date || null,
      due_date: data.due_date || null,
      measure: data.measure,
      goal_baseline: data.goal_baseline ? Number(data.goal_baseline) : null,
      status: "not_started",
    })
    .select()
    .single();

  if (error || !objective) {
    return { error: error?.message ?? "Xəta baş verdi" };
  }

  await supabase.from("achievement_levels").insert(
    ACHIEVEMENT_SCALE.map((lvl) => ({
      objective_id: objective.id,
      score: lvl.score,
      label: lvl.label,
    }))
  );

  revalidatePath(`/performance/${formId}`);
  return { success: true };
}

export async function deleteObjective(formId: string, objectiveId: string) {
  const supabase = await createClient();
  await supabase.from("objectives").delete().eq("id", objectiveId);
  revalidatePath(`/performance/${formId}`);
}

export async function updateObjectiveScore(formId: string, objectiveId: string, score: number) {
  const supabase = await createClient();
  await supabase
    .from("objectives")
    .update({ score, status: "completed" })
    .eq("id", objectiveId);
  revalidatePath(`/performance/${formId}`);
}

export async function saveComments(formId: string, data: {
  employee_comment?: string;
  first_manager_comment?: string;
  hrbp_comment?: string;
  second_manager_comment?: string;
}) {
  const supabase = await createClient();
  await supabase
    .from("form_comments")
    .upsert({ form_id: formId, ...data, updated_at: new Date().toISOString() });
  revalidatePath(`/performance/${formId}`);
}

export async function saveCompetencyComment(formId: string, competencyId: string, comment: string) {
  const supabase = await createClient();
  await supabase.from("competencies").update({ subject_comment: comment }).eq("id", competencyId);
  revalidatePath(`/performance/${formId}`);
}

export async function signForm(formId: string, evaluationScore: number | null, note: string) {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) return { error: "Giriş edilməyib" };

  await supabase.from("signatures").insert({
    form_id: formId,
    signer_id: user.id,
    signer_role: user.role,
    evaluation_score: evaluationScore,
    note,
  });

  const { data: form } = await supabase
    .from("performance_forms")
    .select("subject_user_id")
    .eq("id", formId)
    .single();

  if (form && form.subject_user_id === user.id) {
    await supabase
      .from("performance_forms")
      .update({ employee_signed_at: new Date().toISOString(), status: "pending_manager" })
      .eq("id", formId);
  } else {
    await supabase
      .from("performance_forms")
      .update({ manager_signed_at: new Date().toISOString(), status: "completed" })
      .eq("id", formId);
  }

  revalidatePath(`/performance/${formId}`);
  return { success: true };
}
