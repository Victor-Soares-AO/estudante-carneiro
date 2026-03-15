"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AceitarDialog } from "@/components/dashboard/professor/aceitar-dialog";
import { RejeitarDialog } from "@/components/dashboard/professor/rejeitar-dialog";
import { createClient } from "@/lib/supabase/client";
import {
  formatDate,
  formatDateTime,
  getEstadoBadgeClass,
  getEstadoLabel,
  type EstadoAula,
} from "@/lib/aulas";

interface SlotPedido {
  id: string;
  dia_semana: string;
  periodo: string;
  data_confirmada: string | null;
  hora_confirmada: string | null;
}

interface PedidoDetalheProps {
  pedido: {
    id: string;
    estado: EstadoAula;
    formato: "Presencial" | "Online";
    total_slots: number;
    created_at: string;
    updated_at: string;
    notas_estudante: string | null;
    notas_professor: string | null;
    motivo_rejeicao: string | null;
    estudante: {
      nome: string;
      avatar_url: string | null;
      created_at: string;
    };
    disciplina: string;
    valor_total: number;
    slots: SlotPedido[];
  };
  conversaId?: string | null;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatSlotConfirmacao(slot: SlotPedido) {
  if (!slot.data_confirmada && !slot.hora_confirmada) return "A confirmar";
  const data = slot.data_confirmada ? formatDate(slot.data_confirmada) : "data por definir";
  const hora = slot.hora_confirmada ? slot.hora_confirmada.slice(0, 5) : "hora por definir";
  return `${data} as ${hora}`;
}

export function PedidoDetalhe({ pedido, conversaId }: PedidoDetalheProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [loadingConcluir, setLoadingConcluir] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function marcarConcluido() {
    setLoadingConcluir(true);
    setFeedback(null);
    try {
      const { error } = await supabase.from("aulas").update({ estado: "concluido" }).eq("id", pedido.id);
      if (error) throw error;
      setFeedback("Aula marcada como concluida.");
      router.refresh();
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Nao foi possivel concluir a aula.");
    } finally {
      setLoadingConcluir(false);
    }
  }

  const timelineItems = [
    {
      label: "Pedido criado",
      date: formatDateTime(pedido.created_at),
      active: true,
    },
    {
      label: "Aceite",
      date:
        pedido.estado === "aceite"
          ? formatDateTime(pedido.updated_at)
          : pedido.estado === "concluido"
            ? "Ja ocorreu"
            : null,
      active: pedido.estado === "aceite" || pedido.estado === "concluido",
    },
    {
      label: "Rejeitado",
      date: pedido.estado === "rejeitado" ? formatDateTime(pedido.updated_at) : null,
      active: pedido.estado === "rejeitado",
    },
    {
      label: "Concluido",
      date: pedido.estado === "concluido" ? formatDateTime(pedido.updated_at) : null,
      active: pedido.estado === "concluido",
    },
  ].filter((item) => item.active);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Estudante</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                <AvatarImage src={pedido.estudante.avatar_url ?? undefined} alt={pedido.estudante.nome} />
                <AvatarFallback>{getInitials(pedido.estudante.nome)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{pedido.estudante.nome}</p>
                <p className="text-sm text-muted-foreground">
                  Membro desde {formatDate(pedido.estudante.created_at)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Detalhes da aula</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              Disciplina: <span className="font-medium">{pedido.disciplina}</span>
            </p>
            <p>
              Formato: <span className="font-medium">{pedido.formato}</span>
            </p>
            <p>
              Total de slots: <span className="font-medium">{pedido.total_slots}</span>
            </p>
            <p>
              Pedido criado em: <span className="font-medium">{formatDateTime(pedido.created_at)}</span>
            </p>
            <div className="rounded-md border bg-muted/30 p-3">
              <p className="font-medium">Notas do estudante</p>
              <p className="mt-1 text-muted-foreground">{pedido.notas_estudante || "Sem notas adicionais."}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Slots pedidos</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {pedido.slots.map((slot) => (
                <li key={slot.id} className="rounded-md border px-3 py-2">
                  <p className="font-medium">
                    {slot.dia_semana} - {slot.periodo}
                  </p>
                  {pedido.estado === "aceite" || pedido.estado === "concluido" ? (
                    <p className="text-muted-foreground">Confirmacao: {formatSlotConfirmacao(slot)}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
        {feedback ? (
          <div className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {feedback}
          </div>
        ) : null}

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Accoes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Estado atual</span>
              <Badge className={`text-sm ${getEstadoBadgeClass(pedido.estado)}`}>
                {getEstadoLabel(pedido.estado)}
              </Badge>
            </div>

            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground">Valor total</p>
              <p className="text-2xl font-semibold">{pedido.valor_total.toLocaleString("pt-AO")} Kz</p>
            </div>

            {pedido.estado === "pendente" ? (
              <div className="space-y-2">
                <AceitarDialog aulaId={pedido.id} slots={pedido.slots} triggerLabel="Aceitar pedido" />
                <RejeitarDialog aulaId={pedido.id} triggerLabel="Rejeitar pedido" />
              </div>
            ) : null}

            {pedido.estado === "aceite" ? (
              <div className="space-y-2 rounded-lg border bg-emerald-50 p-3 text-sm text-emerald-800">
                <p>O estudante ja foi notificado da aceitacao.</p>
                {conversaId ? (
                  <Button variant="secondary" className="w-full" asChild>
                    <Link href={`/dashboard/mensagens/${conversaId}`}>Ir para a conversa</Link>
                  </Button>
                ) : null}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={marcarConcluido}
                  disabled={loadingConcluir}
                >
                  {loadingConcluir ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      A concluir...
                    </>
                  ) : (
                    <>
                      <CheckCheck className="size-4" />
                      Marcar como concluido
                    </>
                  )}
                </Button>
              </div>
            ) : null}

            {pedido.estado === "rejeitado" ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                <p className="font-medium">Motivo da rejeicao</p>
                <p className="mt-1">{pedido.motivo_rejeicao || "Sem motivo registado."}</p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Historico</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {timelineItems.map((item, index) => (
                <li key={`${item.label}-${index}`} className="relative pl-5">
                  <span className="absolute left-0 top-1.5 size-2 rounded-full bg-primary" />
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.date}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
