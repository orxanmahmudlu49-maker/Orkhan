import { createClient } from "@/lib/supabase/server";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createClient();

  const { data: results } = q
    ? await supabase
        .from("users")
        .select("id, first_name, last_name, title, department, email, business_phone")
        .or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%,title.ilike.%${q}%`)
        .eq("is_active", true)
        .limit(20)
    : { data: [] };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-900">İşçi Axtarışı</h1>

      <form method="GET" className="mt-6">
        <input
          type="text"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Ad, soyad, vəzifə və ya e-poçt axtar..."
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </form>

      <div className="mt-6 space-y-2">
        {(results ?? []).map((r) => (
          <div key={r.id} className="rounded-lg border border-slate-200 bg-white px-4 py-3">
            <p className="text-sm font-medium text-slate-900">
              {r.first_name} {r.last_name}
            </p>
            <p className="text-xs text-slate-500">
              {r.title ?? "—"} {r.department ? `· ${r.department}` : ""}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {r.email} {r.business_phone ? `· ${r.business_phone}` : ""}
            </p>
          </div>
        ))}
        {q && (!results || results.length === 0) && (
          <p className="text-sm text-slate-400">Nəticə tapılmadı.</p>
        )}
      </div>
    </div>
  );
}
