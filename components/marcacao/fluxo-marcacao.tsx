"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SeleccionarDisciplina } from "@/components/marcacao/seleccionar-disciplina";
import { SeleccionarHorario } from "@/components/marcacao/seleccionar-horario";
import { SeleccionarFormato } from "@/components/marcacao/seleccionar-formato";
import { ResumoPedido } from "@/components/marcacao/resumo-pedido";
import { PagamentoMock } from "@/components/marcacao/pagamento-mock";
import type { DiaSemana, Periodo } from "@/lib/professores";

type FormatoAula = "Presencial" | "Online";
type FormatoProfessor = FormatoAula | "Ambos";

interface Disciplina {
  id: string;
  nome: string;
  descricao: string;
}

interface Slot {
  dia_semana: DiaSemana;
  periodo: Periodo;
}

interface FluxoMarcacaoProps {
  professorId: string;
  professorNome: string;
  professorFormato: FormatoProfessor;
  precoHora: number;
  disciplinas: Disciplina[];
  disponibilidade: Slot[];
}

const STEPS = [
  "Escolher disciplina",
  "Escolher horário",
  "Escolher formato",
  "Resumo e pagamento",
] as const;

export function FluxoMarcacao({
  professorId,
  professorNome,
  professorFormato,
  precoHora,
  disciplinas,
  disponibilidade,
}: FluxoMarcacaoProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [disciplinaId, setDisciplinaId] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [formato, setFormato] = useState<FormatoAula | null>(
    professorFormato === "Ambos" ? null : professorFormato,
  );
  const [notasEstudante, setNotasEstudante] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disciplinaSelecionada = useMemo(
    () => disciplinas.find((disciplina) => disciplina.id === disciplinaId) ?? null,
    [disciplinaId, disciplinas],
  );

  function podeAvancar() {
    if (step === 1) return !!disciplinaId;
    if (step === 2) return slots.length > 0;
    if (step === 3) return !!formato;
    return true;
  }

  function toggleSlot(slot: Slot) {
    setSlots((prev) => {
      const existe = prev.some(
        (item) => item.dia_semana === slot.dia_semana && item.periodo === slot.periodo,
      );
      if (existe) {
        return prev.filter(
          (item) => !(item.dia_semana === slot.dia_semana && item.periodo === slot.periodo),
        );
      }
      return [...prev, slot];
    });
  }

  async function confirmarPagamento() {
    if (!disciplinaId || slots.length === 0 || !formato) return;
    setLoading(true);
    setError(null);

    const response = await fetch("/api/marcacao/confirmar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        professorId,
        disciplinaId,
        slots,
        formato,
        notasEstudante: notasEstudante.trim() || null,
      }),
    });

    const payload = (await response.json()) as { referencia?: string; message?: string };

    if (!response.ok || !payload.referencia) {
      setError(payload.message ?? "Não foi possível confirmar o pedido.");
      setLoading(false);
      return;
    }

    router.push(
      `/explicador/${professorId}/marcar/confirmacao?ref=${encodeURIComponent(payload.referencia)}`,
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-card p-4">
        <div className="mb-3 flex items-center justify-between text-sm">
          {STEPS.map((label, index) => {
            const currentStep = index + 1;
            return (
              <div key={label} className="flex items-center gap-2">
                <span
                  className={`inline-flex size-6 items-center justify-center rounded-full text-xs ${
                    currentStep <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {currentStep}
                </span>
                <span className={currentStep === step ? "font-medium" : "text-muted-foreground"}>
                  Step {currentStep}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground">{STEPS[step - 1]}</p>
      </div>

      <Card>
        <CardContent className="space-y-6 pt-6">
          {step === 1 ? (
            <SeleccionarDisciplina
              disciplinas={disciplinas}
              disciplinaSeleccionadaId={disciplinaId}
              onSelect={setDisciplinaId}
            />
          ) : null}

          {step === 2 ? (
            <SeleccionarHorario
              disponibilidade={disponibilidade}
              seleccionados={slots}
              onToggle={toggleSlot}
            />
          ) : null}

          {step === 3 ? (
            <SeleccionarFormato
              formatoProfessor={professorFormato}
              formatoSeleccionado={formato}
              onSelect={setFormato}
            />
          ) : null}

          {step === 4 && disciplinaSelecionada && slots.length > 0 && formato ? (
            <div className="space-y-4">
              <ResumoPedido
                professor={professorNome}
                disciplina={disciplinaSelecionada.nome}
                slots={slots}
                formato={formato}
                precoPorAulaKz={precoHora}
              />

              <div className="space-y-2">
                <Label htmlFor="notas-estudante">Notas para o professor (opcional)</Label>
                <Textarea
                  id="notas-estudante"
                  maxLength={300}
                  value={notasEstudante}
                  onChange={(event) => setNotasEstudante(event.target.value)}
                  placeholder="Escreve uma mensagem para o professor..."
                />
                <p className="text-right text-xs text-muted-foreground">
                  {notasEstudante.length}/300
                </p>
              </div>

              <PagamentoMock
                totalAulas={slots.length}
                precoPorAulaKz={precoHora}
                totalKz={precoHora * slots.length}
                loading={loading}
                onConfirmar={confirmarPagamento}
              />
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={step === 1}
              onClick={() => setStep((prev) => Math.max(prev - 1, 1))}
            >
              <ChevronLeft className="size-4" />
              Anterior
            </Button>

            {step < 4 ? (
              <Button
                type="button"
                disabled={!podeAvancar()}
                onClick={() => setStep((prev) => Math.min(prev + 1, 4))}
              >
                {step === 2 ? "Continuar" : "Seguinte"}
                <ChevronRight className="size-4" />
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
