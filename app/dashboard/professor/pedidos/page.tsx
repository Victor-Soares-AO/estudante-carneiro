import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PedidoCard } from "@/components/dashboard/professor/pedido-card";
import { createClient } from "@/lib/supabase/server";
import type { EstadoAula } from "@/lib/aulas";

interface PedidosPageProps {
  searchParams: Promise<{ tab?: string }>;
}

interface PedidoRow {
  id: string;
  estado: EstadoAula;
  formato: "Presencial" | "Online";
  total_slots: number;
  notas_estudante: string | null;
  created_at: string;
  profiles: { nome: string | null; avatar_url: string | null } | null;
  disciplinas_catalogo: { nome: string | null } | { nome: string | null }[] | null;
  pagamentos:
    | {
        valor: number;
      }[]
    | {
        valor: number;
      }
    | null;
  aula_slots:
    | {
        id: string;
        dia_semana: string;
        periodo: string;
        data_confirmada: string | null;
        hora_confirmada: string | null;
      }[]
    | null;
}

const tabs = [
  { id: "pendentes", label: "Pendentes", estado: "pendente" as const },
  { id: "aceites", label: "Aceites", estado: "aceite" as const },
  { id: "rejeitados", label: "Rejeitados", estado: "rejeitado" as const },
  { id: "cancelados", label: "Cancelados", estado: "cancelado" as const },
  { id: "todos", label: "Todos", estado: null },
];

export default async function PedidosProfessorPage({ searchParams }: PedidosPageProps) {
  const params = await searchParams;
  const tab = params.tab ?? "pendentes";
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?tab=login");
  }

  const { data: pedidosData } = await supabase
    .from("aulas")
    .select(
      `
      id,
      estado,
      formato,
      total_slots,
      notas_estudante,
      created_at,
      profiles!aulas_estudante_id_fkey(nome, avatar_url),
      disciplinas_catalogo(nome),
      pagamentos(valor),
      aula_slots(id, dia_semana, periodo, data_confirmada, hora_confirmada)
    `,
    )
    .eq("professor_id", user.id)
    .order("created_at", { ascending: false })
    .returns<PedidoRow[]>();

  const pedidos = (pedidosData ?? []).map((pedido) => {
    const pagamento = Array.isArray(pedido.pagamentos) ? pedido.pagamentos[0] : pedido.pagamentos;
    const disciplina = Array.isArray(pedido.disciplinas_catalogo)
      ? pedido.disciplinas_catalogo[0]
      : pedido.disciplinas_catalogo;

    return {
      id: pedido.id,
      estado: pedido.estado,
      formato: pedido.formato,
      total_slots: pedido.total_slots,
      created_at: pedido.created_at,
      notas_estudante: pedido.notas_estudante,
      estudante: {
        nome: pedido.profiles?.nome?.trim() || "Estudante",
        avatar_url: pedido.profiles?.avatar_url ?? null,
      },
      disciplina: disciplina?.nome || "Disciplina",
      valor_total: pagamento?.valor ?? 0,
      slots: pedido.aula_slots ?? [],
    };
  });

  const activeTab = tabs.find((item) => item.id === tab) ?? tabs[0];
  const filtrados =
    activeTab.estado === null ? pedidos : pedidos.filter((pedido) => pedido.estado === activeTab.estado);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pedidos de aula</h1>
        <p className="text-sm text-muted-foreground">
          Gere os pedidos recebidos e acompanha o estado de cada aula.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tabItem) => (
          <Button key={tabItem.id} variant={tabItem.id === activeTab.id ? "default" : "outline"} size="sm" asChild>
            <Link href={`/dashboard/professor/pedidos?tab=${tabItem.id}`}>{tabItem.label}</Link>
          </Button>
        ))}
      </div>

      {filtrados.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((pedido) => (
            <PedidoCard key={pedido.id} pedido={pedido} className="h-full" />
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sem pedidos neste estado</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Assim que novos pedidos surgirem nesta aba, vao aparecer aqui.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
