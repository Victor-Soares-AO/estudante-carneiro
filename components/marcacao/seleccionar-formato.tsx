"use client";

import { cn } from "@/lib/utils";

type FormatoAula = "Presencial" | "Online";
type FormatoProfessor = FormatoAula | "Ambos";

interface SeleccionarFormatoProps {
  formatoProfessor: FormatoProfessor;
  formatoSeleccionado: FormatoAula | null;
  onSelect: (formato: FormatoAula) => void;
}

export function SeleccionarFormato({
  formatoProfessor,
  formatoSeleccionado,
  onSelect,
}: SeleccionarFormatoProps) {
  if (formatoProfessor !== "Ambos") {
    return (
      <div className="rounded-lg border bg-muted/30 p-4">
        <p className="text-sm text-muted-foreground">Formato disponível neste perfil:</p>
        <p className="mt-1 text-lg font-semibold">{formatoProfessor}</p>
      </div>
    );
  }

  const opcoes: FormatoAula[] = ["Presencial", "Online"];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {opcoes.map((opcao) => {
        const activo = formatoSeleccionado === opcao;
        return (
          <button
            key={opcao}
            type="button"
            onClick={() => onSelect(opcao)}
            className={cn(
              "rounded-lg border p-4 text-left transition-colors",
              activo ? "border-primary bg-primary/5" : "border-border hover:border-primary/60",
            )}
          >
            <p className="font-medium">{opcao}</p>
          </button>
        );
      })}
    </div>
  );
}
