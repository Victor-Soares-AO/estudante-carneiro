"use client";

import { useEffect, useMemo, useState } from "react";
import { LayoutDashboard, MessageCircle, UserRound, CalendarClock, Settings, Star } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/shared/dashboard-sidebar";
import { createClient } from "@/lib/supabase/client";

interface DashboardProfessorSidebarProps {
  pedidosPendentes: number;
  userId: string;
  mensagensNaoLidasInicial: number;
  desktopFromMd?: boolean;
}

const navItems = [
  {
    href: "/dashboard/professor",
    label: "Visão geral",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/professor/perfil",
    label: "O meu perfil",
    icon: UserRound,
  },
  {
    href: "/dashboard/professor/pedidos",
    label: "Pedidos de aula",
    icon: CalendarClock,
    badge: 0,
  },
  {
    href: "/dashboard/mensagens",
    label: "Mensagens",
    icon: MessageCircle,
    badge: 0,
  },
  {
    href: "/dashboard/professor/avaliacoes",
    label: "Avaliações",
    icon: Star,
  },
  {
    href: "/dashboard/professor/definicoes",
    label: "Definições",
    icon: Settings,
    disabled: true,
  },
]

export function DashboardProfessorSidebar({
  pedidosPendentes,
  userId,
  mensagensNaoLidasInicial,
  desktopFromMd = false,
}: DashboardProfessorSidebarProps) {
  const supabase = useMemo(() => createClient(), []);
  const [mensagensNaoLidas, setMensagensNaoLidas] = useState(mensagensNaoLidasInicial);

  useEffect(() => {
    async function carregarMensagensNaoLidas() {
      const { count } = await supabase
        .from("notificacoes")
        .select("id", { count: "exact", head: true })
        .eq("utilizador_id", userId)
        .eq("tipo", "nova_mensagem")
        .eq("lida", false);

      setMensagensNaoLidas(count ?? 0);
    }

    const channel = supabase
      .channel(`sidebar-professor-mensagens:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notificacoes",
          filter: `utilizador_id=eq.${userId}`,
        },
        () => {
          void carregarMensagensNaoLidas();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, userId]);

  const items = navItems.map((item) =>
    item.href === "/dashboard/professor/pedidos"
      ? { ...item, badge: pedidosPendentes }
      : item.href === "/dashboard/mensagens"
        ? { ...item, badge: mensagensNaoLidas }
        : item,
  );

  return <DashboardSidebar title="Dashboard Professor" items={items} desktopFromMd={desktopFromMd} />;
}
