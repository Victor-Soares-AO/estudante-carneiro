"use client";

import { cn } from "@/lib/utils";
import { DIAS_SEMANA, PERIODOS, type DiaSemana, type Periodo } from "@/lib/professores";

interface DisponibilidadeFormProps {
  disponibilidade: { dia_semana: DiaSemana; periodo: Periodo }[];
  onToggle: (slot: { dia_semana: DiaSemana; periodo: Periodo }) => void;
}

export function DisponibilidadeForm({
  disponibilidade,
  onToggle,
}: DisponibilidadeFormProps) {
  const selecionados = new Set(
    disponibilidade.map((item) => `${item.dia_semana}|${item.periodo}`),
  );

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[780px] rounded-lg border">
        <div className="grid grid-cols-[140px_repeat(7,minmax(0,1fr))] border-b bg-muted/40">
          <div className="p-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Período
          </div>
          {DIAS_SEMANA.map((dia) => (
            <div key={dia} className="p-3 text-center text-xs font-semibold">
              {dia}
            </div>
          ))}
        </div>

        {PERIODOS.map((periodo) => (
          <div
            key={periodo}
            className="grid grid-cols-[140px_repeat(7,minmax(0,1fr))] border-b last:border-b-0"
          >
            <div className="p-3 text-sm font-medium">{periodo}</div>
            {DIAS_SEMANA.map((dia) => {
              const key = `${dia}|${periodo}`;
              const active = selecionados.has(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onToggle({ dia_semana: dia, periodo })}
                  className={cn(
                    "m-2 rounded-md border px-2 py-2 text-xs transition-colors",
                    active
                      ? "border-emerald-600 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                      : "border-border bg-muted/30 text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {active ? "Disponível" : "Indisponível"}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
