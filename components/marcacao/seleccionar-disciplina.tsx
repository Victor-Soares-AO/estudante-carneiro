"use client";

import { cn } from "@/lib/utils";

interface DisciplinaOpcao {
  id: string;
  nome: string;
  descricao: string;
}

interface SeleccionarDisciplinaProps {
  disciplinas: DisciplinaOpcao[];
  disciplinaSeleccionadaId: string | null;
  onSelect: (disciplinaId: string) => void;
}

export function SeleccionarDisciplina({
  disciplinas,
  disciplinaSeleccionadaId,
  onSelect,
}: SeleccionarDisciplinaProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {disciplinas.map((disciplina) => {
        const activa = disciplina.id === disciplinaSeleccionadaId;
        return (
          <button
            key={disciplina.id}
            type="button"
            onClick={() => onSelect(disciplina.id)}
            className={cn(
              "rounded-lg border p-4 text-left transition-colors",
              activa
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/60",
            )}
          >
            <p className="font-medium">{disciplina.nome}</p>
            <p className="mt-1 text-sm text-muted-foreground">{disciplina.descricao}</p>
          </button>
        );
      })}
    </div>
  );
}
