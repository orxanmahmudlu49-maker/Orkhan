import { getCurrentUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/types";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const rows: [string, string | null][] = [
    ["Ad", user.first_name],
    ["Soyad", user.last_name],
    ["E-poçt", user.email],
    ["Vəzifə", user.title],
    ["Departament", user.department],
    ["Rol", ROLE_LABELS[user.role]],
    ["Əməkdaş ID", user.employee_id],
    ["Lokasiya", user.location],
    ["Telefon", user.business_phone],
    ["Ünvan", user.address_line1],
    ["Şəhər", user.city],
  ];

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-900">Şəxsi Kartım</h1>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        {rows.map(([label, value]) => (
          <div key={label} className="flex px-4 py-3">
            <span className="w-40 text-sm text-slate-500">{label}</span>
            <span className="text-sm text-slate-900">{value || "—"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
