import { redirect } from "next/navigation";
import { ListaConversas } from "@/components/chat/lista-conversas";
import { DashboardEstudanteSidebar } from "@/components/dashboard/estudante/sidebar";
import { DashboardProfessorSidebar } from "@/components/dashboard/professor/sidebar";
import { createClient } from "@/lib/supabase/server";
import type { ChatConversa } from "@/lib/chat";
import { cn } from "@/lib/utils";

interface MensagensLayoutProps {
  children: React.ReactNode;
  params: Promise<{ conversaId?: string }>;
}

interface ConversaRow {
  id: string;
  aula_id: string;
  estudante_id: string;
  professor_id: string;
  created_at: string;
  ultima_mensagem_em: string | null;
  aulas: ChatConversa["aulas"];
  estudante: ChatConversa["estudante"];
  professor: ChatConversa["professor"];
}

interface ProfileRow {
  role: "estudante" | "professor";
}

async function carregarConversas(userId: string, role: "estudante" | "professor") {
  const supabase = await createClient();

  const selectConversa = `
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
    `;

  const carregarPorColuna = async (coluna: "estudante_id" | "professor_id") => {
    const { data } = await supabase
      .from("conversas")
      .select(selectConversa)
      .eq(coluna, userId)
      .returns<ConversaRow[]>();
    return data ?? [];
  };

  let data =
    role === "professor"
      ? await carregarPorColuna("professor_id")
      : await carregarPorColuna("estudante_id");

  // Fallback defensivo: garante que o estudante/professor não perde a lista
  // caso o role guardado em perfil não corresponda ao lado da conversa.
  if (data.length === 0) {
    data =
      role === "professor"
        ? await carregarPorColuna("estudante_id")
        : await carregarPorColuna("professor_id");
  }

  if (data.length === 0) {
    const { data: conversasOr } = await supabase
      .from("conversas")
      .select(selectConversa)
      .or(`estudante_id.eq.${userId},professor_id.eq.${userId}`)
      .returns<ConversaRow[]>();

    data = conversasOr ?? [];
  }

  const conversasBase = (data ?? [])
    .map<ChatConversa>((item) => ({
      ...item,
      aulas: item.aulas,
      estudante: item.estudante,
      professor: item.professor,
      ultimaMensagem: null,
      mensagensNaoLidas: 0,
    }))
    .sort((a, b) => {
      const aDate = new Date(a.ultima_mensagem_em ?? a.created_at).getTime();
      const bDate = new Date(b.ultima_mensagem_em ?? b.created_at).getTime();
      return bDate - aDate;
    });

  const conversasComMeta = await Promise.all(
    conversasBase.map(async (conversa) => {
      const [ultimaMensagemResp, naoLidasResp] = await Promise.all([
        supabase
          .from("mensagens")
          .select("conteudo, created_at, remetente_id, lida")
          .eq("conversa_id", conversa.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle<{
            conteudo: string;
            created_at: string;
            remetente_id: string;
            lida: boolean;
          }>(),
        supabase
          .from("mensagens")
          .select("id", { count: "exact", head: true })
          .eq("conversa_id", conversa.id)
          .eq("lida", false)
          .neq("remetente_id", userId),
      ]);

      return {
        ...conversa,
        ultimaMensagem: ultimaMensagemResp.data
          ? {
              conteudo: ultimaMensagemResp.data.conteudo,
              created_at: ultimaMensagemResp.data.created_at,
              remetente_id: ultimaMensagemResp.data.remetente_id,
              lida: ultimaMensagemResp.data.lida,
            }
          : null,
        mensagensNaoLidas: naoLidasResp.count ?? 0,
      };
    }),
  );

  return conversasComMeta;
}

export default async function MensagensLayout({ children, params }: MensagensLayoutProps) {
  const { conversaId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?tab=login");
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single<ProfileRow>();

  if (!profile) {
    redirect("/dashboard");
  }

  const role = profile.role === "professor" ? "professor" : "estudante";
  const [conversas, { count: mensagensNaoLidas }, { count: pedidosPendentes }] = await Promise.all([
    carregarConversas(user.id, role),
    supabase
      .from("notificacoes")
      .select("id", { count: "exact", head: true })
      .eq("utilizador_id", user.id)
      .eq("tipo", "nova_mensagem")
      .eq("lida", false),
    supabase
      .from("aulas")
      .select("id", { count: "exact", head: true })
      .eq("professor_id", user.id)
      .eq("estado", "pendente"),
  ]);
  const mobileMostrarLista = !conversaId;

  const sidebarNode =
    role === "professor" ? (
      <DashboardProfessorSidebar
        pedidosPendentes={pedidosPendentes ?? 0}
        userId={user.id}
        mensagensNaoLidasInicial={mensagensNaoLidas ?? 0}
        desktopFromMd
      />
    ) : (
      <DashboardEstudanteSidebar
        userId={user.id}
        mensagensNaoLidasInicial={mensagensNaoLidas ?? 0}
        desktopFromMd
      />
    );

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden">
      <div className="shrink-0 border-b px-3 py-2 md:hidden">
        {sidebarNode}
      </div>

      <div className="flex h-full min-h-0">
        <div className="hidden h-full w-60 shrink-0 border-r md:block">
          {sidebarNode}
        </div>

        <aside
          className={cn(
            "h-full shrink-0 border-r bg-background",
            mobileMostrarLista
              ? "flex w-full flex-col md:w-80"
              : "hidden md:flex md:w-80 md:flex-col",
          )}
        >
          <div className="border-b px-4 py-4">
            <h1 className="text-lg font-semibold">Mensagens</h1>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <ListaConversas conversas={conversas} conversaActivaId={conversaId} userId={user.id} />
          </div>
        </aside>

        <section
          className={cn(
            "h-full min-w-0 flex-1",
            mobileMostrarLista ? "hidden md:block" : "block",
          )}
        >
          {children}
        </section>
      </div>
    </div>
  );
}
