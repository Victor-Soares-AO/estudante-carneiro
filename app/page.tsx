"use client";

import { useState, useMemo } from "react";
import { Search, Sparkles, Users, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ExplicadorCard } from "@/components/explicador-card";
import { Filtros, type FiltrosState } from "@/components/filtros";
import { explicadores } from "@/lib/mock-data";

const filtrosIniciais: FiltrosState = {
  disciplina: "todas",
  formato: "todos",
  precoMax: 10000,
  avaliacaoMin: 0,
};

export default function Home() {
  const [pesquisa, setPesquisa] = useState("");
  const [filtros, setFiltros] = useState<FiltrosState>(filtrosIniciais);

  const resultados = useMemo(() => {
    return explicadores.filter((e) => {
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
  }, [pesquisa, filtros]);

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
                  <strong className="text-foreground">500+</strong>{" "}
                  explicadores
                </span>
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-1.5">
                <BookOpen className="size-4 text-primary" />
                <span>
                  <strong className="text-foreground">15.000+</strong> aulas
                  realizadas
                </span>
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-1.5">
                <Sparkles className="size-4 text-primary" />
                <span>
                  <strong className="text-foreground">4.8</strong> avaliação
                  média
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
        />

        {resultados.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resultados.map((explicador) => (
              <ExplicadorCard key={explicador.id} explicador={explicador} />
            ))}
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
