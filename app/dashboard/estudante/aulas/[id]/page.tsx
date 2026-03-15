import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Estrelas } from "@/components/avaliacoes/estrelas";
import { FormularioAvaliacao } from "@/components/avaliacoes/formulario-avaliacao";
import { getEstadoBadgeClass, getEstadoLabel, type EstadoAula } from "@/lib/aulas";
import { createClient } from "@/lib/supabase/server";

interface AulaDetalhePageProps {
  params: Promise<{ id: string }>;
}

interface AulaDetalheRow {
  id: string;
  estado: EstadoAula;
  formato: "Presencial" | "Online";
  total_slots: number;
  notas_estudante: string | null;
  notas_professor: string | null;
  created_at: string;
  professor_id: string;
  profiles: { nome: string | null; avatar_url: string | null } | null;
  disciplinas_catalogo: { nome: string | null } | { nome: string | null }[] | null;
  pagamentos: { valor: number; estado: string }[] | { valor: number; estado: string } | null;
  aula_slots:
    | {
        id: string;
        dia_semana: string;
        periodo: string;
        data_confirmada: string | null;
        hora_confirmada: string | null;
      }[]
    | null;
  avaliacoes:
    | {
        id: string;
        nota: number;
        comentario: string | null;
        created_at: string;
      }[]
    | {
        id: string;
        nota: number;
        comentario: string | null;
        created_at: string;
      }
    | null;
}

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((n) => n[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(data: string) {
  return new Date(data).toLocaleDateString("pt-AO");
}

export default async function AulaDetalheEstudantePage({ params }: AulaDetalhePageProps) {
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
      created_at,
      professor_id,
      profiles!aulas_professor_id_fkey(nome, avatar_url),
      disciplinas_catalogo(nome),
      pagamentos(valor, estado),
      aula_slots(id, dia_semana, periodo, data_confirmada, hora_confirmada),
      avaliacoes(id, nota, comentario, created_at)
    `,
    )
    .eq("id", id)
    .eq("estudante_id", user.id)
    .maybeSingle<AulaDetalheRow>();

  if (!data) {
    notFound();
  }

  const professorNome = data.profiles?.nome?.trim() || "Professor";
  const disciplina = Array.isArray(data.disciplinas_catalogo)
    ? data.disciplinas_catalogo[0]
    : data.disciplinas_catalogo;
  const pagamento = Array.isArray(data.pagamentos) ? data.pagamentos[0] : data.pagamentos;
  const avaliacao = Array.isArray(data.avaliacoes) ? data.avaliacoes[0] : data.avaliacoes;
  const podeAvaliar = data.estado === "concluido" && !avaliacao;

  const { data: conversa } = await supabase
    .from("conversas")
    .select("id")
    .eq("aula_id", data.id)
    .maybeSingle<{ id: string }>();

  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" asChild>
        <Link href="/dashboard/estudante/aulas">
          <ArrowLeft className="size-4" />
          Voltar às aulas
        </Link>
      </Button>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Detalhe da aula</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={data.profiles?.avatar_url ?? undefined} alt={professorNome} />
              <AvatarFallback>{getInitials(professorNome)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{professorNome}</p>
              <p className="text-sm text-muted-foreground">{disciplina?.nome ?? "Disciplina"}</p>
            </div>
            <Badge className={`ml-auto ${getEstadoBadgeClass(data.estado)}`}>{getEstadoLabel(data.estado)}</Badge>
          </div>

          <div className="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
            <p>Formato: {data.formato}</p>
            <p>Slots: {data.total_slots}</p>
            <p>Valor pago: {(pagamento?.valor ?? 0).toLocaleString("pt-AO")} Kz</p>
            <p>Pedido em: {formatDate(data.created_at)}</p>
          </div>

          <div className="rounded-md border p-3">
            <p className="font-medium">Slots</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              {(data.aula_slots ?? []).map((slot) => (
                <li key={slot.id}>
                  {slot.dia_semana} - {slot.periodo}
                  {slot.data_confirmada || slot.hora_confirmada ? (
                    <>
                      {" "}
                      (confirmado {slot.data_confirmada ? formatDate(slot.data_confirmada) : "data por definir"}
                      {slot.hora_confirmada ? ` às ${slot.hora_confirmada.slice(0, 5)}` : ""})
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-md border p-3 text-sm">
            <p className="font-medium">Notas do estudante</p>
            <p className="mt-1 text-muted-foreground">{data.notas_estudante || "Sem notas adicionais."}</p>
            <p className="mt-3 font-medium">Resposta do professor</p>
            <p className="mt-1 text-muted-foreground">{data.notas_professor || "Sem resposta adicional."}</p>
          </div>

          {data.estado === "aceite" && conversa?.id ? (
            <Button asChild>
              <Link href={`/dashboard/mensagens/${conversa.id}`}>Enviar mensagem</Link>
            </Button>
          ) : null}
        </CardContent>
      </Card>

      {podeAvaliar ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Avaliar aula</CardTitle>
          </CardHeader>
          <CardContent>
            <FormularioAvaliacao aulaId={data.id} estudanteId={user.id} professorId={data.professor_id} />
          </CardContent>
        </Card>
      ) : null}

      {avaliacao ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>A tua avaliação</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Estrelas value={avaliacao.nota} readOnly />
            <p className="text-sm text-muted-foreground">{avaliacao.comentario || "Sem comentário."}</p>
            <p className="text-xs text-muted-foreground">Enviada em {formatDate(avaliacao.created_at)}</p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
