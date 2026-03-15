import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PerfilHeader } from "@/components/perfil/perfil-header";
import { PerfilDisponibilidade } from "@/components/perfil/perfil-disponibilidade";
import { PerfilAvaliacoes } from "@/components/perfil/perfil-avaliacoes";
import { PerfilSidebar } from "@/components/perfil/perfil-sidebar";
import { createClient } from "@/lib/supabase/server";
import { mapProfessorRawToExplicador } from "@/lib/professores";
import type { AvaliacaoListaItem } from "@/components/avaliacoes/lista-avaliacoes";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("professor_perfis")
    .select(
      `
        id,
        bio,
        ano_inicio_carreira,
        preco_hora,
        formato,
        localizacao,
        profiles:profiles!professor_perfis_id_fkey(nome, avatar_url)
      `,
    )
    .eq("id", id)
    .eq("visivel", true)
    .maybeSingle();

  const explicador = data ? mapProfessorRawToExplicador(data) : null;
  if (!explicador) return { title: "Explicador não encontrado" };

  return {
    title: `Aulas com ${explicador.nome} — Estudante Carneiro`,
    description: explicador.bio,
  };
}

export default async function PerfilExplicador({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("professor_perfis")
    .select(
      `
        id,
        bio,
        ano_inicio_carreira,
        preco_hora,
        formato,
        localizacao,
        profiles:profiles!professor_perfis_id_fkey(nome, avatar_url),
        formacoes(grau, curso, instituicao, ano_conclusao),
        professor_disciplinas(
          descricao,
          disciplinas_catalogo(nome)
        ),
        disponibilidade(dia_semana, periodo)
      `,
    )
    .eq("id", id)
    .eq("visivel", true)
    .maybeSingle();

  const [{ data: ratingData }, { data: avaliacoesData }] = await Promise.all([
    supabase
      .from("professor_rating")
      .select("media_avaliacao, total_avaliacoes")
      .eq("professor_id", id)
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
      .eq("professor_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const explicador = data ? mapProfessorRawToExplicador(data) : null;

  if (!explicador) notFound();

  const rating = ratingData as { media_avaliacao: number | null; total_avaliacoes: number | null } | null;
  const listaAvaliacoes =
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
        const disciplinaContainer = Array.isArray(item.aulas) ? item.aulas[0] : item.aulas;
        const disciplinaRaw = Array.isArray(disciplinaContainer?.disciplinas_catalogo)
          ? disciplinaContainer?.disciplinas_catalogo[0]
          : disciplinaContainer?.disciplinas_catalogo;
        return {
          id: item.id,
          nome: item.profiles?.nome?.trim() || "Estudante",
          avatar_url: item.profiles?.avatar_url ?? null,
          nota: item.nota,
          comentario: item.comentario,
          data: item.created_at,
          disciplina: disciplinaRaw?.nome ?? null,
        } satisfies AvaliacaoListaItem;
      }) ?? [];

  explicador.avaliacao = rating?.media_avaliacao ?? 0;
  explicador.avaliacoes = listaAvaliacoes.map((item) => ({
    nome: item.nome,
    foto: item.avatar_url ?? "",
    nota: item.nota,
    comentario: item.comentario ?? "",
    data: item.data,
  }));

  return (
    <main className="min-h-screen pt-20 pb-16">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1 text-sm text-muted-foreground">
          <Button
            variant="link"
            size="sm"
            className="h-auto p-0 text-muted-foreground"
            asChild
          >
            <Link href="/">Home</Link>
          </Button>
          <ChevronRight className="size-3.5" />
          <span className="font-medium text-foreground">
            {explicador.nome}
          </span>
        </nav>
      </div>

      {/* Content */}
      <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Coluna esquerda */}
          <div className="min-w-0 flex-1 space-y-8">
            <PerfilHeader explicador={explicador} />

            <Separator />

            <PerfilDisponibilidade
              disponibilidade={explicador.disponibilidade}
            />

            <Separator />

            <PerfilAvaliacoes
              avaliacoes={listaAvaliacoes}
              avaliacaoMedia={explicador.avaliacao}
              totalAvaliacoes={rating?.total_avaliacoes ?? listaAvaliacoes.length}
            />
          </div>

          {/* Coluna direita — Sidebar */}
          <div className="w-full shrink-0 lg:w-[340px]">
            <PerfilSidebar explicador={explicador} />
          </div>
        </div>
      </div>
    </main>
  );
}
