import { MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Estrelas } from "@/components/avaliacoes/estrelas";
import { ListaAvaliacoes } from "@/components/avaliacoes/lista-avaliacoes";
import { createClient } from "@/lib/supabase/server";

export default async function ProfessorAvaliacoesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: rating }, { data: avaliacoesData }] = await Promise.all([
    supabase
      .from("professor_rating")
      .select("media_avaliacao, total_avaliacoes")
      .eq("professor_id", user!.id)
      .maybeSingle(),
    supabase
      .from("avaliacoes")
      .select(
        `
        id,
        nota,
        comentario,
        created_at,
        profiles!avaliacoes_estudante_id_fkey(nome, avatar_url),
        aulas!avaliacoes_aula_id_fkey(
          disciplinas_catalogo(nome)
        )
      `,
      )
      .eq("professor_id", user!.id)
      .order("created_at", { ascending: false }),
  ]);

  const avaliacoes =
    (avaliacoesData as
      | {
          id: string;
          nota: number;
          comentario: string | null;
          created_at: string;
          profiles: { nome: string | null; avatar_url: string | null } | null;
          aulas:
            | {
                disciplinas_catalogo: { nome: string | null } | { nome: string | null }[] | null;
              }
            | {
                disciplinas_catalogo: { nome: string | null } | { nome: string | null }[] | null;
              }[]
            | null;
        }[]
      | null)
      ?.map((item) => {
        const aula = Array.isArray(item.aulas) ? item.aulas[0] : item.aulas;
        const disciplina = Array.isArray(aula?.disciplinas_catalogo)
          ? aula?.disciplinas_catalogo[0]
          : aula?.disciplinas_catalogo;
        return {
          id: item.id,
          nome: item.profiles?.nome?.trim() || "Estudante",
          avatar_url: item.profiles?.avatar_url ?? null,
          nota: item.nota,
          comentario: item.comentario,
          data: item.created_at,
          disciplina: disciplina?.nome ?? null,
        };
      }) ?? [];

  const media = rating?.media_avaliacao ?? 0;
  const total = rating?.total_avaliacoes ?? 0;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Avaliações</h1>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Resumo</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Média geral</p>
            <p className="text-3xl font-semibold">{media ? media.toFixed(1) : "—"}</p>
          </div>
          <Estrelas value={Math.round(media)} readOnly />
          <p className="text-sm text-muted-foreground">{total} avaliações</p>
        </CardContent>
      </Card>

      {avaliacoes.length > 0 ? (
        <ListaAvaliacoes avaliacoes={avaliacoes} showDisciplina />
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <MessageSquare className="size-8 text-muted-foreground" />
            <p className="font-medium">Sem avaliações recebidas</p>
            <p className="text-sm text-muted-foreground">
              As avaliações dos estudantes vão aparecer aqui quando terminares aulas.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
