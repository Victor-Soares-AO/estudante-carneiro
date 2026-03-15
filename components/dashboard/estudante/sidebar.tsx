"use client";

import { useEffect, useMemo, useState } from "react";
import { LayoutDashboard, BookOpenCheck, Search, MessageCircle, UserRound, Settings } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/shared/dashboard-sidebar";
import { createClient } from "@/lib/supabase/client";

const items = [
  { href: "/dashboard/estudante", label: "Visão geral", icon: LayoutDashboard },
  { href: "/dashboard/estudante/aulas", label: "As minhas aulas", icon: BookOpenCheck },
  { href: "/dashboard/mensagens", label: "Mensagens", icon: MessageCircle, badge: 0 },
  { href: "/", label: "Encontrar explicador", icon: Search },
  { href: "/dashboard/estudante/perfil", label: "O meu perfil", icon: UserRound },
  { href: "/dashboard/estudante/definicoes", label: "Definições", icon: Settings },
];

interface DashboardEstudanteSidebarProps {
  userId: string;
  mensagensNaoLidasInicial: number;
  desktopFromMd?: boolean;
}

export function DashboardEstudanteSidebar({
  userId,
  mensagensNaoLidasInicial,
  desktopFromMd = false,
}: DashboardEstudanteSidebarProps) {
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
      .channel(`sidebar-estudante-mensagens:${userId}`)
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

  const navItems = items.map((item) =>
    item.href === "/dashboard/mensagens" ? { ...item, badge: mensagensNaoLidas } : item,
  );

  return <DashboardSidebar title="Dashboard Estudante" items={navItems} desktopFromMd={desktopFromMd} />;
}
