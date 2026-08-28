import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { FORM_STATUS_LABELS } from "@/lib/types";
import Link from "next/link";

export default async function PerformanceListPage() {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const isManagerView = user!.role !== "employee";

  const { data: myForms } = await supabase
    .from("performance_forms")
    .select("id, status, review_due_date, subject_user_id, users:subject_user_id(first_name,last_name)")
    .eq("subject_user_id", user!.id)
    .order("created_at", { ascending: false });

  const { data: teamForms } = isManagerView
    ? await supabase
        .from("performance_forms")
        .select("id, status, review_due_date, subject_user_id, users:subject_user_id(first_name,last_name)")
        .eq("manager_id", user!.id)
        .order("created_at", { ascending: false })
    : { data: null };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold text-slate-900">Performans Formaları</h1>

      <section className="mt-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Mənim Formalarım</h2>
        <FormTable forms={myForms ?? []} showSubject={false} />
      </section>

      {isManagerView && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Komandamın Formaları</h2>
          <FormTable forms={teamForms ?? []} showSubject={true} />
        </section>
      )}
    </div>
  );
}

type FormRow = {
  id: string;
  status: string;
  review_due_date: string | null;
  subject_user_id: string;
  users: { first_name: string; last_name: string } | { first_name: string; last_name: string }[] | null;
};

function FormTable({ forms, showSubject }: { forms: FormRow[]; showSubject: boolean }) {
  if (forms.length === 0) {
    return <p className="text-sm text-slate-400">Forma tapılmadı.</p>;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
      {forms.map((f) => {
        const subject = Array.isArray(f.users) ? f.users[0] : f.users;
        return (
          <Link
            key={f.id}
            href={`/performance/${f.id}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition"
          >
            <div>
              {showSubject && subject && (
                <p className="text-sm font-medium text-slate-900">
                  {subject.first_name} {subject.last_name}
                </p>
              )}
              <p className="text-xs text-slate-500">
                {FORM_STATUS_LABELS[f.status as keyof typeof FORM_STATUS_LABELS]}
                {f.review_due_date ? ` · Son tarix: ${f.review_due_date}` : ""}
              </p>
            </div>
            <span className="text-slate-300">→</span>
          </Link>
        );
      })}
    </div>
  );
}
