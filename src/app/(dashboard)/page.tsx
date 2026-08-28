import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { FORM_STATUS_LABELS } from "@/lib/types";
import Link from "next/link";

export default async function HomePage() {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data: myForms } = await supabase
    .from("performance_forms")
    .select("id, status, review_due_date, template_id")
    .eq("subject_user_id", user!.id)
    .neq("status", "completed");

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold text-slate-900">
        Xoş gəldiniz, {user?.first_name}
      </h1>
      <p className="text-sm text-slate-500 mt-1">
        {user?.title ?? ""} {user?.department ? `· ${user.department}` : ""}
      </p>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/performance"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition"
        >
          <p className="text-sm font-medium text-slate-900">Performans Formaları</p>
          <p className="text-xs text-slate-500 mt-1">Hədəflərinizi görün və doldurun</p>
        </Link>
        <Link
          href="/org-chart"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition"
        >
          <p className="text-sm font-medium text-slate-900">Təşkilati Sxem</p>
          <p className="text-xs text-slate-500 mt-1">Komandanızı və rəhbərlik zəncirini görün</p>
        </Link>
        <Link
          href="/search"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition"
        >
          <p className="text-sm font-medium text-slate-900">İşçi Axtarışı</p>
          <p className="text-xs text-slate-500 mt-1">Həmkarlarınızın məlumatlarını tapın</p>
        </Link>
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Bugün üçün</h2>
        {myForms && myForms.length > 0 ? (
          <div className="space-y-2">
            {myForms.map((f) => (
              <Link
                key={f.id}
                href={`/performance/${f.id}`}
                className="block rounded-lg border border-slate-200 bg-white px-4 py-3 hover:border-blue-300 transition"
              >
                <p className="text-sm font-medium text-slate-900">
                  {FORM_STATUS_LABELS[f.status as keyof typeof FORM_STATUS_LABELS]}
                </p>
                {f.review_due_date && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    Son tarix: {f.review_due_date}
                  </p>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">Gözləyən tapşırıq yoxdur.</p>
        )}
      </div>
    </div>
  );
}
