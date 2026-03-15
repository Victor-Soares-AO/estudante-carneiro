import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/server";

type EstadoAula = "pendente" | "aceite" | "rejeitado" | "cancelado" | "concluido";

interface AulasPageProps {
  searchParams: Promise<{ tab?: string }>;
}

interface AulaItem {
  id: string;
  estado: EstadoAula;
  total_slots: number;
  formato: "Presencial" | "Online";
  created_at: string;
  motivo_rejeicao: string | null;
  professor_perfis:
    | {
        profiles: { nome: string | null; avatar_url: string | null } | null;
      }
    | {
        profiles: { nome: string | null; avatar_url: string | null } | null;
      }[]
    | null;
  disciplinas_catalogo: { nome: string | null } | { nome: string | null }[] | null;
  pagamentos:
    | { valor: number; estado: string; referencia: string }[]
    | { valor: number; estado: string; referencia: string }
    | null;
  aula_slots:
    | {
        dia_semana: string;
        periodo: string;
        data_confirmada: string | null;
        hora_confirmada: string | null;
      }[]
    | null;
  avaliacoes: { id: string }[] | { id: string } | null;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function badgeEstado(estado: EstadoAula) {
  if (estado === "pendente") return "bg-amber-500/10 text-amber-700";
  if (estado === "aceite") return "bg-emerald-500/10 text-emerald-700";
  if (estado === "rejeitado") return "bg-red-500/10 text-red-700";
  if (estado === "cancelado") return "bg-slate-500/10 text-slate-700";
  return "bg-blue-500/10 text-blue-700";
}

export default async function AulasEstudantePage({ searchParams }: AulasPageProps) {
  const params = await searchParams;
  const tab = params.tab ?? "todas";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?tab=login");
  }
  const userId = user.id;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const profileData = profile as { role: "estudante" | "professor" } | null;
  if (!profileData || profileData.role !== "estudante") {
    redirect("/dashboard");
  }

  async function cancelarPedido(formData: FormData) {
    "use server";
    const aulaId = formData.get("aulaId");
    const activeTab = formData.get("tab")?.toString() ?? "todas";
    if (typeof aulaId !== "string") return;

    const actionClient = await createClient();
    await actionClient
      .from("aulas")
      .update({ estado: "cancelado" })
      .eq("id", aulaId)
      .eq("estudante_id", userId)
      .eq("estado", "pendente");

    revalidatePath("/dashboard/estudante/aulas");
    redirect(`/dashboard/estudante/aulas?tab=${activeTab}`);
  }

  const { data } = await supabase
    .from("aulas")
    .select(
      `
        id,
        estado,
        total_slots,
        formato,
        created_at,
        motivo_rejeicao,
        professor_perfis(
          profiles(nome, avatar_url)
        ),
        disciplinas_catalogo(nome),
        pagamentos(valor, estado, referencia),
        aula_slots(dia_semana, periodo, data_confirmada, hora_confirmada),
        avaliacoes(id)
      `,
    )
    .eq("estudante_id", userId)
    .order("created_at", { ascending: false })
    .returns<AulaItem[]>();

  const aulas = data ?? [];

  const filtradas = aulas.filter((aula) => {
    if (tab === "pendentes") return aula.estado === "pendente";
    if (tab === "aceites") return aula.estado === "aceite";
    if (tab === "historico") return ["rejeitado", "cancelado", "concluido"].includes(aula.estado);
    return true;
  });

  const tabs = [
    { id: "todas", label: "Todas" },
    { id: "pendentes", label: "Pendentes" },
    { id: "aceites", label: "Aceites" },
    { id: "historico", label: "Histórico" },
  ];

  return (
    <main className="mx-auto min-h-full w-full max-w-6xl pb-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">As minhas aulas</h1>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tabItem) => (
          <Button key={tabItem.id} variant={tab === tabItem.id ? "default" : "outline"} size="sm" asChild>
            <Link href={`/dashboard/estudante/aulas?tab=${tabItem.id}`}>{tabItem.label}</Link>
          </Button>
        ))}
      </div>

      {filtradas.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtradas.map((aula) => {
            const professorPerfil = Array.isArray(aula.professor_perfis)
              ? aula.professor_perfis[0]
              : aula.professor_perfis;
            const professorNome = professorPerfil?.profiles?.nome?.trim() || "Professor";
            const professorAvatar = professorPerfil?.profiles?.avatar_url ?? undefined;
            const disciplina = Array.isArray(aula.disciplinas_catalogo)
              ? aula.disciplinas_catalogo[0]
              : aula.disciplinas_catalogo;
            const pagamento = Array.isArray(aula.pagamentos) ? aula.pagamentos[0] : aula.pagamentos;
            const avaliacao = Array.isArray(aula.avaliacoes) ? aula.avaliacoes[0] : aula.avaliacoes;

            return (
              <Card key={aula.id} className="h-full">
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={professorAvatar} alt={professorNome} />
                        <AvatarFallback>{getInitials(professorNome)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">{professorNome}</CardTitle>
                        <p className="text-sm text-muted-foreground">{disciplina?.nome ?? "Disciplina"}</p>
                      </div>
                    </div>
                    <Badge className={badgeEstado(aula.estado)}>{aula.estado}</Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    {aula.total_slots > 1
                      ? `${aula.total_slots} aulas`
                      : aula.aula_slots?.[0]
                        ? `Dia e período: ${aula.aula_slots[0].dia_semana} - ${aula.aula_slots[0].periodo}`
                        : "Horário por definir"}
                  </p>
                  <p>Formato: {aula.formato}</p>
                  <p>Preço pago: {(pagamento?.valor ?? 0).toLocaleString("pt-AO")} Kz</p>
                  <p>Data do pedido: {new Date(aula.created_at).toLocaleDateString("pt-AO")}</p>

                  {aula.aula_slots && aula.aula_slots.length > 0 ? (
                    <details className="rounded-md border px-3 py-2">
                      <summary className="cursor-pointer font-medium text-foreground">
                        Ver horários
                      </summary>
                      <ul className="mt-2 space-y-1">
                        {aula.aula_slots.map((slot, index) => (
                          <li key={`${slot.dia_semana}-${slot.periodo}-${index}`}>
                            {slot.dia_semana} - {slot.periodo}
                            {slot.data_confirmada || slot.hora_confirmada ? (
                              <>
                                {" "}
                                (confirmado{" "}
                                {slot.data_confirmada
                                  ? new Date(slot.data_confirmada).toLocaleDateString("pt-AO")
                                  : "data a definir"}
                                {slot.hora_confirmada ? ` às ${slot.hora_confirmada.slice(0, 5)}` : ""})
                              </>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}

                  {aula.estado === "rejeitado" ? (
                    <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                      <p className="font-medium">Motivo da rejeicao</p>
                      <p className="mt-1">{aula.motivo_rejeicao || "Sem motivo registado."}</p>
                    </div>
                  ) : null}

                  {aula.estado === "pendente" ? (
                    <form action={cancelarPedido} className="pt-2">
                      <input type="hidden" name="aulaId" value={aula.id} />
                      <input type="hidden" name="tab" value={tab} />
                      <Button type="submit" variant="outline" size="sm">
                        Cancelar pedido
                      </Button>
                    </form>
                  ) : null}

                  {aula.estado === "concluido" && !avaliacao ? (
                    <div className="pt-2">
                      <Button asChild size="sm">
                        <Link href={`/dashboard/estudante/aulas/${aula.id}`}>Avaliar aula</Link>
                      </Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Nenhuma aula encontrada neste filtro.</p>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
