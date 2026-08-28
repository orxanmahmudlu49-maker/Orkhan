"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createTemplate(data: {
  name: string;
  review_year: number;
  self_weight: number;
  department_weight: number;
  sustainability_weight: number;
  competency_weight: number;
}) {
  const supabase = await createClient();
  const user = await getCurrentUser();
  await supabase.from("form_templates").insert({ ...data, created_by: user?.id });
  revalidatePath("/admin");
}

export async function launchForm(data: {
  template_id: string;
  subject_user_id: string;
  review_start_date: string;
  review_due_date: string;
}) {
  const supabase = await createClient();

  const { data: subject } = await supabase
    .from("users")
    .select("manager_id, second_manager_id, hrbp_id")
    .eq("id", data.subject_user_id)
    .single();

  await supabase.from("performance_forms").insert({
    template_id: data.template_id,
    subject_user_id: data.subject_user_id,
    manager_id: subject?.manager_id ?? null,
    second_manager_id: subject?.second_manager_id ?? null,
    hrbp_id: subject?.hrbp_id ?? null,
    review_start_date: data.review_start_date || null,
    review_due_date: data.review_due_date || null,
    status: "in_progress",
  });

  revalidatePath("/admin");
  revalidatePath("/performance");
}

export async function updateUserRole(userId: string, role: string) {
  const supabase = await createClient();
  await supabase.from("users").update({ role }).eq("id", userId);
  revalidatePath("/admin");
}

export async function updateUserManager(userId: string, managerId: string | null) {
  const supabase = await createClient();
  await supabase.from("users").update({ manager_id: managerId || null }).eq("id", userId);
  revalidatePath("/admin");
}
