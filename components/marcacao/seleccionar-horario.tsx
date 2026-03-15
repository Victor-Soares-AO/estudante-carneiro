"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { DIAS_SEMANA, PERIODOS, type DiaSemana, type Periodo } from "@/lib/professores";

interface Slot {
  dia_semana: DiaSemana;
  periodo: Periodo;
}

interface SeleccionarHorarioProps {
  disponibilidade: Slot[];
  seleccionados: Slot[];
  onToggle: (slot: Slot) => void;
}

export function SeleccionarHorario({
  disponibilidade,
  seleccionados,
  onToggle,
}: SeleccionarHorarioProps) {
  const disponiveis = new Set(disponibilidade.map((slot) => `${slot.dia_semana}::${slot.periodo}`));
  const activos = new Set(seleccionados.map((slot) => `${slot.dia_semana}::${slot.periodo}`));

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <div className="min-w-[560px]">
          <div className="mb-2 grid grid-cols-[120px_1fr_1fr_1fr] gap-2 text-center text-xs font-medium text-muted-foreground">
            <div />
            {PERIODOS.map((periodo) => (
              <div key={periodo}>{periodo}</div>
            ))}
          </div>

          <div className="space-y-2">
            {DIAS_SEMANA.map((dia) => (
              <div
                key={dia}
                className="grid grid-cols-[120px_1fr_1fr_1fr] items-center gap-2 rounded-lg border px-3 py-2.5"
              >
                <span className="text-sm font-medium">{dia}</span>
                {PERIODOS.map((periodo) => {
                  const chave = `${dia}::${periodo}`;
                  const activo = activos.has(chave);
                  const disponivel = disponiveis.has(chave);

                  return (
                    <button
                      key={periodo}
                      type="button"
                      disabled={!disponivel}
                      onClick={() => onToggle({ dia_semana: dia, periodo })}
                      className={cn(
                        "inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-xs transition-colors",
                        !disponivel && "cursor-not-allowed border-muted bg-muted/50 text-muted-foreground/70",
                        disponivel &&
                          !activo &&
                          "border-border bg-background hover:border-primary/60",
                        activo && "border-primary bg-primary text-primary-foreground",
                      )}
                    >
                      {disponivel ? (
                        <>
                          {activo ? <Check className="size-3.5" /> : null}
                          {activo ? "Seleccionado" : "Disponível"}
                        </>
                      ) : (
                        "Indisponível"
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {seleccionados.length > 0 ? (
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{seleccionados.length}</span>{" "}
          horário(s) seleccionado(s)
        </p>
      ) : null}
    </div>
  );
}
