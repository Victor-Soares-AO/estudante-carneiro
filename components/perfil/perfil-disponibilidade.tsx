import { Badge } from "@/components/ui/badge";
import type { Disponibilidade } from "@/lib/types/explicador";

const TODOS_PERIODOS = ["Manhã", "Tarde", "Noite"] as const;

const TODOS_DIAS = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
];

interface PerfilDisponibilidadeProps {
  disponibilidade: Disponibilidade[];
}

export function PerfilDisponibilidade({
  disponibilidade,
}: PerfilDisponibilidadeProps) {
  const diasMap = new Map(disponibilidade.map((d) => [d.dia, d.periodos]));

  return (
    <div>
      <h2 className="text-lg font-semibold">Disponibilidade</h2>
      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[480px]">
          {/* Header */}
          <div className="mb-2 grid grid-cols-[120px_1fr_1fr_1fr] gap-2 text-center text-xs font-medium text-muted-foreground">
            <div />
            {TODOS_PERIODOS.map((p) => (
              <div key={p}>{p}</div>
            ))}
          </div>

          {/* Rows */}
          <div className="space-y-1.5">
            {TODOS_DIAS.map((dia) => {
              const periodos = diasMap.get(dia);
              return (
                <div
                  key={dia}
                  className="grid grid-cols-[120px_1fr_1fr_1fr] items-center gap-2 rounded-lg border px-3 py-2.5"
                >
                  <span className="text-sm font-medium">{dia}</span>
                  {TODOS_PERIODOS.map((periodo) => {
                    const disponivel = periodos?.includes(periodo);
                    return (
                      <div key={periodo} className="flex justify-center">
                        {disponivel ? (
                          <Badge className="bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                            Disponível
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground/50">
                            —
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
