import { notFound, redirect } from "next/navigation";
import { ConversaChat } from "@/components/chat/conversa-chat";
import { createClient } from "@/lib/supabase/server";
import type { ChatMensagem } from "@/lib/chat";

interface MensagensConversaPageProps {
  params: Promise<{ conversaId: string }>;
}

interface ProfileRoleRow {
  role: "estudante" | "professor";
}

export default async function MensagensConversaPage({ params }: MensagensConversaPageProps) {
  const { conversaId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?tab=login");
  }

  const [conversaResp, profileResp] = await Promise.all([
    supabase
      .from("conversas")
      .select(
        `
        id,
        aula_id,
        estudante_id,
        professor_id,
        created_at,
        ultima_mensagem_em,
        aulas(
          id,
          estado,
          disciplinas_catalogo(nome)
        ),
        estudante:profiles!conversas_estudante_id_fkey(id, nome, avatar_url),
        professor:profiles!conversas_professor_id_fkey(id, nome, avatar_url)
      `,
      )
      .eq("id", conversaId)
      .or(`estudante_id.eq.${user.id},professor_id.eq.${user.id}`)
      .maybeSingle(),
    supabase.from("profiles").select("role").eq("id", user.id).single<ProfileRoleRow>(),
  ]);
  const conversa = conversaResp.data;

  if (!conversa) {
    notFound();
  }

  const { data: mensagens } = await supabase
    .from("mensagens")
    .select("id, conversa_id, remetente_id, conteudo, lida, created_at")
    .eq("conversa_id", conversaId)
    .order("created_at", { ascending: true })
    .returns<ChatMensagem[]>();

  const role = profileResp.data?.role === "professor" ? "professor" : "estudante";
  const aulaHref =
    role === "professor"
      ? `/dashboard/professor/pedidos/${conversa.aula_id}`
      : `/dashboard/estudante/aulas/${conversa.aula_id}`;

  return (
    <div className="h-full min-w-0 border-l">
      <ConversaChat
        conversa={conversa}
        initialMensagens={mensagens ?? []}
        userId={user.id}
        aulaHref={aulaHref}
        showBackButton
      />
    </div>
  );
}
