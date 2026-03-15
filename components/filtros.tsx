"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PRECO_SEM_LIMITE = 999999;

export interface FiltrosState {
  disciplina: string;
  formato: string;
  precoMax: number;
  avaliacaoMin: number;
}

interface FiltrosProps {
  filtros: FiltrosState;
  onFiltrosChange: (filtros: FiltrosState) => void;
  totalResultados: number;
  disciplinas: string[];
}

export function Filtros({
  filtros,
  onFiltrosChange,
  totalResultados,
  disciplinas,
}: FiltrosProps) {
  const temFiltrosAtivos =
    filtros.disciplina !== "todas" ||
    filtros.formato !== "todos" ||
    filtros.precoMax !== PRECO_SEM_LIMITE ||
    filtros.avaliacaoMin !== 0;

  const limparFiltros = () => {
    onFiltrosChange({
      disciplina: "todas",
      formato: "todos",
      precoMax: PRECO_SEM_LIMITE,
      avaliacaoMin: 0,
    });
  };

  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <SlidersHorizontal className="size-4 text-primary" />
          <span>Filtrar</span>
        </div>

        <Separator orientation="vertical" className="hidden h-5 sm:block" />

        <Select
          value={filtros.disciplina}
          onValueChange={(v) =>
            onFiltrosChange({ ...filtros, disciplina: v })
          }
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Disciplina" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as disciplinas</SelectItem>
            {disciplinas.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filtros.formato}
          onValueChange={(v) =>
            onFiltrosChange({ ...filtros, formato: v })
          }
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Formato" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os formatos</SelectItem>
            <SelectItem value="Online">Online</SelectItem>
            <SelectItem value="Presencial">Presencial</SelectItem>
            <SelectItem value="Ambos">Ambos</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={String(filtros.precoMax)}
          onValueChange={(v) =>
            onFiltrosChange({ ...filtros, precoMax: Number(v) })
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Preço máximo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={String(PRECO_SEM_LIMITE)}>Qualquer preço</SelectItem>
            <SelectItem value="10000">Até 10.000 Kz/h</SelectItem>
            <SelectItem value="2500">Até 2.500 Kz/h</SelectItem>
            <SelectItem value="3000">Até 3.000 Kz/h</SelectItem>
            <SelectItem value="3500">Até 3.500 Kz/h</SelectItem>
            <SelectItem value="4000">Até 4.000 Kz/h</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={String(filtros.avaliacaoMin)}
          onValueChange={(v) =>
            onFiltrosChange({ ...filtros, avaliacaoMin: Number(v) })
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Avaliação mínima" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Qualquer avaliação</SelectItem>
            <SelectItem value="4">4+ estrelas</SelectItem>
            <SelectItem value="4.5">4.5+ estrelas</SelectItem>
            <SelectItem value="4.8">4.8+ estrelas</SelectItem>
          </SelectContent>
        </Select>

        <div className="ml-auto flex items-center gap-2">
          {temFiltrosAtivos && (
            <Button
              variant="ghost"
              size="sm"
              onClick={limparFiltros}
              className="text-muted-foreground"
            >
              <X className="size-3.5" />
              Limpar
            </Button>
          )}
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {totalResultados}
            </span>{" "}
            {totalResultados === 1 ? "explicador" : "explicadores"}
          </p>
        </div>
      </div>
    </div>
  );
}
