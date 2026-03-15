import { PerfilForm } from "@/components/dashboard/professor/perfil-form";
import type { DisciplinaCatalogoItem, DisciplinaSelecionada } from "@/components/dashboard/professor/disciplinas-form";
import type { FormacaoItem } from "@/components/dashboard/professor/formacoes-form";
import { createClient } from "@/lib/supabase/server";
import type { DiaSemana, Periodo } from "@/lib/professores";

export default async function DashboardProfessorPerfilPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [profileRes, professorRes, formacoesRes, catalogoRes, disciplinasRes, disponibilidadeRes] =
    await Promise.all([
      supabase.from("profiles").select("nome, avatar_url").eq("id", user!.id).single(),
      supabase
        .from("professor_perfis")
        .select("bio, ano_inicio_carreira, preco_hora, formato, localizacao")
        .eq("id", user!.id)
        .maybeSingle(),
      supabase
        .from("formacoes")
        .select("id, grau, curso, instituicao, ano_conclusao")
        .eq("professor_id", user!.id)
        .order("created_at", { ascending: true }),
      supabase
        .from("disciplinas_catalogo")
        .select("id, nome, area, aprovada, sugerida_por")
        .or(`aprovada.eq.true,sugerida_por.eq.${user!.id}`)
        .order("area", { ascending: true })
        .order("nome", { ascending: true }),
      supabase
        .from("professor_disciplinas")
        .select("disciplina_id, descricao")
        .eq("professor_id", user!.id),
      supabase
        .from("disponibilidade")
        .select("dia_semana, periodo")
        .eq("professor_id", user!.id),
    ]);

  const nome = profileRes.data?.nome ?? "Professor";
  const avatarUrl = profileRes.data?.avatar_url ?? null;
  const perfil = professorRes.data;
  const formacoes = (formacoesRes.data ?? []) as FormacaoItem[];
  const catalogo = (catalogoRes.data ?? []) as DisciplinaCatalogoItem[];
  const disciplinas = (disciplinasRes.data ?? []) as DisciplinaSelecionada[];
  const disponibilidade = (disponibilidadeRes.data ?? []) as {
    dia_semana: DiaSemana;
    periodo: Periodo;
  }[];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">O meu perfil</h1>
      <p className="text-sm text-muted-foreground">
        Completa as secções abaixo para activares o teu perfil público.
      </p>
      <PerfilForm
        userId={user!.id}
        nomeInicial={nome}
        avatarUrlInicial={avatarUrl}
        perfilInicial={perfil}
        formacoesIniciais={formacoes}
        catalogoDisciplinasInicial={catalogo}
        disciplinasSelecionadasIniciais={disciplinas}
        disponibilidadeInicial={disponibilidade}
      />
    </div>
  );
}
