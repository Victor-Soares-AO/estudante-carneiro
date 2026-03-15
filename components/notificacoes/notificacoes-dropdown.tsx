"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, BookOpenCheck, Clock3, MessageCircle, MessageSquareX, Star, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { formatRelativeTime } from "@/lib/aulas";
import { cn } from "@/lib/utils";

type TipoNotificacao =
  | "pedido_recebido"
  | "pedido_aceite"
  | "pedido_rejeitado"
  | "pedido_cancelado"
  | "nova_avaliacao"
  | "nova_mensagem";

interface NotificacaoRow {
  id: string;
  tipo: TipoNotificacao;
  aula_id: string;
  lida: boolean;
  created_at: string;
}

interface AulaMetaRow {
  id: string;
  profiles: { nome: string | null } | null;
  professor_perfis:
    | {
        profiles: { nome: string | null } | null;
      }[]
    | {
        profiles: { nome: string | null } | null;
      }
    | null;
}

interface NotificacoesDropdownProps {
  userId: string;
  role: "estudante" | "professor";
}

function getIcon(tipo: TipoNotificacao) {
  if (tipo === "pedido_recebido") return Clock3;
  if (tipo === "pedido_aceite") return BookOpenCheck;
  if (tipo === "pedido_rejeitado") return XCircle;
  if (tipo === "nova_avaliacao") return Star;
  if (tipo === "nova_mensagem") return MessageCircle;
  return MessageSquareX;
}

function getMensagem(
  tipo: TipoNotificacao,
  role: "estudante" | "professor",
  estudanteNome: string,
  professorNome: string,
) {
  if (tipo === "pedido_recebido") return `Novo pedido de aula de ${estudanteNome}`;
  if (tipo === "pedido_aceite") return `O teu pedido foi aceite por ${professorNome}`;
  if (tipo === "pedido_rejeitado") return `O teu pedido foi rejeitado por ${professorNome}`;
  if (tipo === "nova_avaliacao") return `Recebeste uma nova avaliação de ${estudanteNome}`;
  if (tipo === "nova_mensagem") return `Nova mensagem de ${role === "professor" ? estudanteNome : professorNome}`;
  if (role === "professor") return `Um pedido foi cancelado por ${estudanteNome}`;
  return "O teu pedido foi cancelado";
}

export function NotificacoesDropdown({ userId, role }: NotificacoesDropdownProps) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notificacoes, setNotificacoes] = useState<NotificacaoRow[]>([]);
  const [aulasMeta, setAulasMeta] = useState<Record<string, AulaMetaRow>>({});

  async function carregarNotificacoes() {
    setLoading(true);

    const { data: notificacoesData } = await supabase
      .from("notificacoes")
      .select("id, tipo, aula_id, lida, created_at")
      .eq("utilizador_id", userId)
      .order("created_at", { ascending: false })
      .limit(10)
      .returns<NotificacaoRow[]>();

    const lista = notificacoesData ?? [];
    setNotificacoes(lista);

    const aulaIds = [...new Set(lista.map((item) => item.aula_id))];
    if (aulaIds.length === 0) {
      setAulasMeta({});
      setLoading(false);
      return;
    }

    const { data: aulasData } = await supabase
      .from("aulas")
      .select(
        `
        id,
        profiles!aulas_estudante_id_fkey(nome),
        professor_perfis!aulas_professor_id_fkey(
          profiles(nome)
        )
      `,
      )
      .in("id", aulaIds)
      .returns<AulaMetaRow[]>();

    const metaMap =
      aulasData?.reduce<Record<string, AulaMetaRow>>((acc, aula) => {
        acc[aula.id] = aula;
        return acc;
      }, {}) ?? {};

    setAulasMeta(metaMap);
    setLoading(false);
  }

  async function marcarTodasLidas() {
    await supabase.from("notificacoes").update({ lida: true }).eq("lida", false).eq("utilizador_id", userId);
    await carregarNotificacoes();
  }

  async function abrirNotificacao(item: NotificacaoRow) {
    if (!item.lida) {
      await supabase.from("notificacoes").update({ lida: true }).eq("id", item.id);
    }

    setOpen(false);

    if (item.tipo === "nova_mensagem") {
      const { data: conversa } = await supabase
        .from("conversas")
        .select("id")
        .eq("aula_id", item.aula_id)
        .maybeSingle<{ id: string }>();

      if (conversa?.id) {
        router.push(`/dashboard/mensagens/${conversa.id}`);
        return;
      }
    }

    if (role === "professor") {
      if (item.tipo === "nova_avaliacao") {
        router.push("/dashboard/professor/avaliacoes");
        return;
      }
      router.push(`/dashboard/professor/pedidos/${item.aula_id}`);
      return;
    }

    router.push("/dashboard/estudante/aulas");
  }

  useEffect(() => {
    void carregarNotificacoes();

    const channel = supabase
      .channel(`notificacoes:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notificacoes",
          filter: `utilizador_id=eq.${userId}`,
        },
        () => {
          void carregarNotificacoes();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, userId]);

  const naoLidas = notificacoes.filter((item) => !item.lida).length;

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) {
          void carregarNotificacoes();
        }
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className="relative z-10">
          <Bell className="size-4" />
          {naoLidas > 0 ? (
            <span className="absolute -right-1 -top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {naoLidas > 9 ? "9+" : naoLidas}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-2">
        <div className="mb-2 flex items-center justify-between px-1">
          <DropdownMenuLabel className="p-0">Notificacoes</DropdownMenuLabel>
          {naoLidas > 0 ? (
            <Button size="sm" variant="ghost" onClick={marcarTodasLidas}>
              Marcar todas como lidas
            </Button>
          ) : null}
        </div>

        {loading ? (
          <p className="px-2 py-4 text-sm text-muted-foreground">A carregar...</p>
        ) : notificacoes.length === 0 ? (
          <p className="px-2 py-4 text-sm text-muted-foreground">Sem notificacoes por agora.</p>
        ) : (
          <div className="max-h-96 space-y-1 overflow-y-auto">
            {notificacoes.map((item) => {
              const Icon = getIcon(item.tipo);
              const meta = aulasMeta[item.aula_id];
              const estudanteNome = meta?.profiles?.nome?.trim() || "Estudante";
              const professorPerfil = Array.isArray(meta?.professor_perfis)
                ? meta?.professor_perfis[0]
                : meta?.professor_perfis;
              const professorNome = professorPerfil?.profiles?.nome?.trim() || "Professor";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void abrirNotificacao(item)}
                  className={cn(
                    "w-full rounded-lg border px-3 py-2 text-left transition-colors hover:bg-muted",
                    !item.lida && "border-blue-200 bg-blue-50/70",
                  )}
                >
                  <div className="flex items-start gap-2">
                    <Icon className="mt-0.5 size-4 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {getMensagem(item.tipo, role, estudanteNome, professorNome)}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatRelativeTime(item.created_at)}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <DropdownMenuSeparator className="mt-2" />
        <div className="px-1 pt-1">
          <Button variant="ghost" size="sm" asChild className="w-full justify-start">
            <Link href={role === "professor" ? "/dashboard/professor/pedidos" : "/dashboard/estudante/aulas"}>
              Ver todas as aulas
            </Link>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
