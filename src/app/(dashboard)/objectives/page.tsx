import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ObjectivesPage() {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data: forms } = await supabase
    .from("performance_forms")
    .select("id")
    .eq("subject_user_id", user!.id);

  const formIds = (forms ?? []).map((f) => f.id);

  const { data: objectives } = formIds.length
    ? await supabase
        .from("objectives")
        .select("*")
        .in("form_id", formIds)
        .order("created_at", { ascending: false })
    : { data: [] };

  const totalWeight = (objectives ?? []).reduce((sum, o) => sum + Number(o.weight ?? 0), 0);

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold text-slate-900">Hədəflərim</h1>
      <p className="text-sm text-slate-500 mt-1">Ümumi çəki: {totalWeight.toFixed(1)}%</p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-2 font-medium">Hədəf</th>
              <th className="text-left px-4 py-2 font-medium">Kateqoriya</th>
              <th className="text-left px-4 py-2 font-medium">Çəki</th>
              <th className="text-left px-4 py-2 font-medium">Son tarix</th>
              <th className="text-left px-4 py-2 font-medium">Bal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(objectives ?? []).map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-2.5 text-slate-900">{o.objective_name}</td>
                <td className="px-4 py-2.5 text-slate-500">{o.category}</td>
                <td className="px-4 py-2.5 text-slate-500">{o.weight}%</td>
                <td className="px-4 py-2.5 text-slate-500">{o.due_date ?? "—"}</td>
                <td className="px-4 py-2.5 text-slate-500">{o.score ?? "—"}</td>
              </tr>
            ))}
            {(!objectives || objectives.length === 0) && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  Hədəf tapılmadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
