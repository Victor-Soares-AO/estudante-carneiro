import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PedidoDetalhe } from "@/components/dashboard/professor/pedido-detalhe";
import { createClient } from "@/lib/supabase/server";
import type { EstadoAula } from "@/lib/aulas";

interface PedidoDetalhePageProps {
  params: Promise<{ id: string }>;
}

interface PedidoDetalheRow {
  id: string;
  estado: EstadoAula;
  formato: "Presencial" | "Online";
  total_slots: number;
  notas_estudante: string | null;
  notas_professor: string | null;
  motivo_rejeicao: string | null;
  created_at: string;
  updated_at: string;
  profiles: { nome: string | null; avatar_url: string | null; created_at: string } | null;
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

export default async function PedidoDetalhePage({ params }: PedidoDetalhePageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?tab=login");
  }

  const { data } = await supabase
    .from("aulas")
    .select(
      `
      id,
      estado,
      formato,
      total_slots,
      notas_estudante,
      notas_professor,
      motivo_rejeicao,
      created_at,
      updated_at,
      profiles!aulas_estudante_id_fkey(nome, avatar_url, created_at),
      disciplinas_catalogo(nome),
      pagamentos(valor),
      aula_slots(id, dia_semana, periodo, data_confirmada, hora_confirmada)
    `,
    )
    .eq("id", id)
    .eq("professor_id", user.id)
    .maybeSingle<PedidoDetalheRow>();

  if (!data) {
    notFound();
  }

  const pagamento = Array.isArray(data.pagamentos) ? data.pagamentos[0] : data.pagamentos;
  const disciplina = Array.isArray(data.disciplinas_catalogo)
    ? data.disciplinas_catalogo[0]
    : data.disciplinas_catalogo;

  const pedido = {
    id: data.id,
    estado: data.estado,
    formato: data.formato,
    total_slots: data.total_slots,
    created_at: data.created_at,
    updated_at: data.updated_at,
    notas_estudante: data.notas_estudante,
    notas_professor: data.notas_professor,
    motivo_rejeicao: data.motivo_rejeicao,
    estudante: {
      nome: data.profiles?.nome?.trim() || "Estudante",
      avatar_url: data.profiles?.avatar_url ?? null,
      created_at: data.profiles?.created_at ?? data.created_at,
    },
    disciplina: disciplina?.nome || "Disciplina",
    valor_total: pagamento?.valor ?? 0,
    slots: data.aula_slots ?? [],
  };

  const { data: conversa } = await supabase
    .from("conversas")
    .select("id")
    .eq("aula_id", data.id)
    .maybeSingle<{ id: string }>();

  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" asChild>
        <Link href="/dashboard/professor/pedidos">
          <ArrowLeft className="size-4" />
          Voltar para pedidos
        </Link>
      </Button>

      <PedidoDetalhe pedido={pedido} conversaId={conversa?.id ?? null} />
    </div>
  );
}
