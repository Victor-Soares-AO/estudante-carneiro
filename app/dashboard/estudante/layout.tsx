import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { DashboardEstudanteSidebar } from "@/components/dashboard/estudante/sidebar";

interface EstudanteDashboardLayoutProps {
  children: React.ReactNode;
}

export const metadata: Metadata = {
  title: "Dashboard — Estudante Carneiro",
  description: "Gere as tuas aulas, perfil e progresso no dashboard do estudante.",
  openGraph: {
    title: "Dashboard — Estudante Carneiro",
    description: "Gere as tuas aulas, perfil e progresso no dashboard do estudante.",
    images: ["/og-image.png"],
  },
};

export default async function EstudanteDashboardLayout({ children }: EstudanteDashboardLayoutProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?tab=login");
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();

  if (!profile || profile.role !== "estudante") {
    redirect("/dashboard");
  }

  const { count: mensagensNaoLidas } = await supabase
    .from("notificacoes")
    .select("id", { count: "exact", head: true })
    .eq("utilizador_id", user.id)
    .eq("tipo", "nova_mensagem")
    .eq("lida", false);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1400px] flex-col lg:flex-row">
      <DashboardEstudanteSidebar userId={user.id} mensagensNaoLidasInicial={mensagensNaoLidas ?? 0} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
