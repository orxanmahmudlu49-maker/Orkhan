import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createTemplate, launchForm } from "./actions";
import RoleSelect from "./RoleSelect";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "hrbp")) {
    redirect("/");
  }

  const supabase = await createClient();

  const { data: templates } = await supabase
    .from("form_templates")
    .select("*")
    .order("created_at", { ascending: false });

  const { data: users } = await supabase
    .from("users")
    .select("id, first_name, last_name, email, role, manager_id")
    .eq("is_active", true)
    .order("first_name");


  return (
    <div className="max-w-4xl space-y-10">
      <h1 className="text-2xl font-semibold text-slate-900">Admin Panel</h1>

      {/* Templates */}
      <section>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Forma Şablonları</h2>
        <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 mb-4">
          {(templates ?? []).map((t) => (
            <div key={t.id} className="px-4 py-3 text-sm">
              <span className="font-medium text-slate-900">{t.name}</span>
              <span className="text-slate-500 ml-2">
                ({t.review_year}) · Self {t.self_weight}% · Dept {t.department_weight}% · Sustainability{" "}
                {t.sustainability_weight}% · Competency {t.competency_weight}%
              </span>
            </div>
          ))}
          {(!templates || templates.length === 0) && (
            <p className="px-4 py-3 text-sm text-slate-400">Hələ şablon yoxdur.</p>
          )}
        </div>

        <form
          action={async (formData: FormData) => {
            "use server";
            await createTemplate({
              name: String(formData.get("name")),
              review_year: Number(formData.get("review_year")),
              self_weight: Number(formData.get("self_weight") ?? 0),
              department_weight: Number(formData.get("department_weight") ?? 0),
              sustainability_weight: Number(formData.get("sustainability_weight") ?? 0),
              competency_weight: Number(formData.get("competency_weight") ?? 0),
            });
          }}
          className="rounded-lg border border-slate-200 bg-slate-50 p-4 grid grid-cols-3 gap-3"
        >
          <input name="name" required placeholder="Şablon adı" className="col-span-3 rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
          <input name="review_year" type="number" required defaultValue={new Date().getFullYear()} placeholder="İl" className="rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
          <input name="self_weight" type="number" placeholder="Self %" className="rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
          <input name="department_weight" type="number" placeholder="Department %" className="rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
          <input name="sustainability_weight" type="number" placeholder="Sustainability %" className="rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
          <input name="competency_weight" type="number" placeholder="Competency %" className="rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
          <button type="submit" className="col-span-3 rounded-md bg-blue-600 text-white text-sm py-1.5 hover:bg-blue-700">
            Şablon yarat
          </button>
        </form>
      </section>

      {/* Launch form */}
      <section>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Forma Başlat</h2>
        <form
          action={async (formData: FormData) => {
            "use server";
            await launchForm({
              template_id: String(formData.get("template_id")),
              subject_user_id: String(formData.get("subject_user_id")),
              review_start_date: String(formData.get("review_start_date") ?? ""),
              review_due_date: String(formData.get("review_due_date") ?? ""),
            });
          }}
          className="rounded-lg border border-slate-200 bg-slate-50 p-4 grid grid-cols-2 gap-3"
        >
          <select name="template_id" required className="rounded-md border border-slate-300 px-2 py-1.5 text-sm">
            <option value="">Şablon seçin</option>
            {(templates ?? []).map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select name="subject_user_id" required className="rounded-md border border-slate-300 px-2 py-1.5 text-sm">
            <option value="">İşçi seçin</option>
            {(users ?? []).map((u) => (
              <option key={u.id} value={u.id}>
                {u.first_name} {u.last_name}
              </option>
            ))}
          </select>
          <input name="review_start_date" type="date" className="rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
          <input name="review_due_date" type="date" className="rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
          <button type="submit" className="col-span-2 rounded-md bg-blue-600 text-white text-sm py-1.5 hover:bg-blue-700">
            Başlat
          </button>
        </form>
      </section>

      {/* Users */}
      <section>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">İstifadəçilər</h2>
        <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
          {(users ?? []).map((u) => (
            <div key={u.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <div>
                <p className="font-medium text-slate-900">
                  {u.first_name} {u.last_name}
                </p>
                <p className="text-xs text-slate-500">{u.email}</p>
              </div>
              <RoleSelect userId={u.id} currentRole={u.role} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
