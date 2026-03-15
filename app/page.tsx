"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Sparkles, Users, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ExplicadorCard } from "@/components/explicador-card";
import { Filtros, type FiltrosState } from "@/components/filtros";
import { createClient } from "@/lib/supabase/client";
import { calcularExperiencia } from "@/lib/professores";
import type { Explicador } from "@/lib/types/explicador";

const filtrosIniciais: FiltrosState = {
  disciplina: "todas",
  formato: "todos",
  precoMax: 999999,
  avaliacaoMin: 0,
};

export default function Home() {
  const [pesquisa, setPesquisa] = useState("");
  const [filtros, setFiltros] = useState<FiltrosState>(filtrosIniciais);
  const [explicadoresSupabase, setExplicadoresSupabase] = useState<Explicador[]>([]);
  const [isLoadingSupabase, setIsLoadingSupabase] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function carregarTodosProfessores() {
      try {
        const supabase = createClient();
        const [{ data }, { data: ratingsData }] = await Promise.all([
          supabase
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
              professor_disciplinas(
                descricao,
                disciplinas_catalogo(nome)
              )
            `,
          )
          .eq("visivel", true),
          supabase.from("professor_rating").select("professor_id, media_avaliacao, total_avaliacoes"),
        ]);

        if (!mounted || !data) return;

        const ratingsMap =
          ratingsData?.reduce<Record<string, { media_avaliacao: number; total_avaliacoes: number }>>(
            (acc, item) => {
              acc[item.professor_id] = {
                media_avaliacao: item.media_avaliacao ?? 0,
                total_avaliacoes: item.total_avaliacoes ?? 0,
              };
              return acc;
            },
            {},
          ) ?? {};

        const transformados: Explicador[] = data
          .map((item): Explicador | null => {
            const profile = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles;
            const nome = profile?.nome?.trim();
            if (!nome) return null;

            const disciplinasDetalhadas =
              item.professor_disciplinas
                ?.map((disciplina) => {
                  const catalogo = Array.isArray(disciplina.disciplinas_catalogo)
                    ? disciplina.disciplinas_catalogo[0]
                    : disciplina.disciplinas_catalogo;
                  const nomeDisciplina = catalogo?.nome?.trim();
                  if (!nomeDisciplina) return null;
                  return {
                    nome: nomeDisciplina,
                    descricao:
                      disciplina.descricao?.trim() || "Descrição não informada.",
                  };
                })
                .filter(
                  (disciplina): disciplina is { nome: string; descricao: string } =>
                    disciplina !== null,
                ) ?? [];

            return {
              id: item.id,
              nome,
              foto: profile?.avatar_url || "",
              disciplinas: disciplinasDetalhadas.map((disciplina) => disciplina.nome),
              preco_hora: item.preco_hora ?? 0,
              avaliacao: ratingsMap[item.id]?.media_avaliacao ?? 0,
              total_aulas: 0,
              formato: (item.formato ?? "Online") as Explicador["formato"],
              localizacao: item.localizacao ?? "Localização não informada",
              bio: item.bio ?? "Sem biografia.",
              formacao: "Formação não informada",
              experiencia_anos: calcularExperiencia(item.ano_inicio_carreira),
              total_estudantes: 0,
              disciplinas_detalhadas: disciplinasDetalhadas,
              disponibilidade: [] as Explicador["disponibilidade"],
              avaliacoes: [] as Explicador["avaliacoes"],
            };
          })
          .filter((item): item is Explicador => item !== null);

        setExplicadoresSupabase(transformados);
      } finally {
        if (mounted) setIsLoadingSupabase(false);
      }
    }

    void carregarTodosProfessores();
    return () => {
      mounted = false;
    };
  }, []);

  const dataBase = explicadoresSupabase;
  const disciplinasDisponiveis = useMemo(
    () =>
      Array.from(new Set(dataBase.flatMap((explicador) => explicador.disciplinas))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [dataBase],
  );

  const resultados = useMemo(() => {
    return dataBase.filter((e) => {
      const matchPesquisa =
        pesquisa.trim() === "" ||
        e.nome.toLowerCase().includes(pesquisa.toLowerCase()) ||
        e.disciplinas.some((d) =>
          d.toLowerCase().includes(pesquisa.toLowerCase())
        ) ||
        e.localizacao.toLowerCase().includes(pesquisa.toLowerCase());

      const matchDisciplina =
        filtros.disciplina === "todas" ||
        e.disciplinas.includes(filtros.disciplina);

      const matchFormato =
        filtros.formato === "todos" ||
        e.formato === filtros.formato ||
        e.formato === "Ambos";

      const matchPreco = e.preco_hora <= filtros.precoMax;
      const matchAvaliacao = e.avaliacao >= filtros.avaliacaoMin;

      return (
        matchPesquisa &&
        matchDisciplina &&
        matchFormato &&
        matchPreco &&
        matchAvaliacao
      );
    });
  }, [pesquisa, filtros, dataBase]);

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="border-b bg-muted/40 pb-16 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background px-4 py-1.5 text-sm font-medium text-primary shadow-sm">
              <Sparkles className="size-3.5" />
              O melhor marketplace de explicadores de Angola
            </div>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Encontra o explicador{" "}
              <span className="text-primary">certo para ti</span>
            </h1>

            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Conectamos estudantes a explicadores qualificados em todo o país.
              Aprende ao teu ritmo, presencialmente ou online.
            </p>

            {/* Search bar */}
            <div className="mt-10 flex items-center gap-2 rounded-xl border bg-background p-1.5 shadow-lg shadow-black/5">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={pesquisa}
                  onChange={(e) => setPesquisa(e.target.value)}
                  placeholder="Pesquisa por disciplina, explicador ou localização..."
                  className="h-10 border-0 pl-9 shadow-none focus-visible:ring-0"
                />
              </div>
              <Button size="lg" className="shrink-0">
                <Search className="size-4" />
                Pesquisar
              </Button>
            </div>

            {/* Stats */}
            <div className="mt-10 flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Users className="size-4 text-primary" />
              <span>
                <strong className="text-foreground">{dataBase.length}</strong> explicadores
              </span>
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-1.5">
                <BookOpen className="size-4 text-primary" />
                <span>
                  <strong className="text-foreground">15.000+</strong> aulas realizadas
                </span>
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-1.5">
                <Sparkles className="size-4 text-primary" />
                <span>
                  <strong className="text-foreground">
                    {dataBase.length > 0
                      ? (
                          dataBase.reduce((acc, item) => acc + item.avaliacao, 0) /
                          dataBase.length
                        ).toFixed(1)
                      : "0.0"}
                  </strong>{" "}
                  avaliação média
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explicadores */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Filtros
          filtros={filtros}
          onFiltrosChange={setFiltros}
          totalResultados={resultados.length}
          disciplinas={disciplinasDisponiveis}
        />

        {isLoadingSupabase ? (
          <p className="mt-3 text-sm text-muted-foreground">A carregar explicadores...</p>
        ) : null}

        {resultados.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resultados.map((explicador) => (
              <ExplicadorCard key={explicador.id} explicador={explicador} />
            ))}
          </div>
        ) : dataBase.length === 0 && !isLoadingSupabase ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <Users className="size-7 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">
              Nenhum explicador disponível de momento. Volta em breve.
            </h3>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <Search className="size-7 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">
              Nenhum explicador encontrado
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Tenta ajustar os filtros ou pesquisar por outros termos.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setPesquisa("");
                setFiltros(filtrosIniciais);
              }}
            >
              Limpar pesquisa
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}
