import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type ChainPerson = { id: string; first_name: string; last_name: string; title: string | null };

async function getChain(
  supabase: Awaited<ReturnType<typeof createClient>>,
  startId: string
): Promise<ChainPerson[]> {
  const chain: ChainPerson[] = [];
  let currentId: string | null = startId;
  let depth = 0;

  while (currentId && depth < 5) {
    const result: {
      data: (ChainPerson & { manager_id: string | null }) | null;
    } = await supabase
      .from("users")
      .select("id, first_name, last_name, title, manager_id")
      .eq("id", currentId)
      .single();
    if (!result.data) break;
    chain.unshift(result.data);
    currentId = result.data.manager_id;
    depth++;
  }

  return chain;
}

export default async function OrgChartPage() {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const chain = user!.manager_id ? await getChain(supabase, user!.manager_id) : [];

  const { data: directReports } = await supabase
    .from("users")
    .select("id, first_name, last_name, title")
    .eq("manager_id", user!.id)
    .eq("is_active", true);

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-900">Təşkilati Sxem</h1>

      <div className="mt-6 flex flex-col items-center gap-3">
        {chain.map((p) => (
          <PersonNode key={p.id} name={`${p.first_name} ${p.last_name}`} title={p.title} />
        ))}

        <div className="w-px h-4 bg-slate-300" />
        <PersonNode name={`${user!.first_name} ${user!.last_name}`} title={user!.title} highlight />

        {directReports && directReports.length > 0 && (
          <>
            <div className="w-px h-4 bg-slate-300" />
            <div className="flex flex-wrap justify-center gap-3">
              {directReports.map((p) => (
                <PersonNode key={p.id} name={`${p.first_name} ${p.last_name}`} title={p.title} small />
              ))}
            </div>
          </>
        )}
      </div>

      <p className="mt-8 text-center text-sm text-slate-500">
        Birbaşa tabeliyində: {directReports?.length ?? 0} nəfər
      </p>
    </div>
  );
}

function PersonNode({
  name,
  title,
  highlight,
  small,
}: {
  name: string;
  title: string | null;
  highlight?: boolean;
  small?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border px-4 py-2 text-center ${
        highlight
          ? "border-blue-400 bg-blue-50"
          : "border-slate-200 bg-white"
      } ${small ? "text-xs px-3 py-1.5" : "text-sm"}`}
    >
      <p className="font-medium text-slate-900">{name}</p>
      {title && <p className="text-slate-500 text-xs">{title}</p>}
    </div>
  );
}
