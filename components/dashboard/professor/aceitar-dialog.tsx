"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";

interface SlotPedido {
  id: string;
  dia_semana: string;
  periodo: string;
  data_confirmada: string | null;
  hora_confirmada: string | null;
}

interface AceitarDialogProps {
  aulaId: string;
  slots: SlotPedido[];
  triggerLabel?: string;
}

interface SlotInputState {
  data: string;
  hora: string;
}

export function AceitarDialog({ aulaId, slots, triggerLabel = "Aceitar" }: AceitarDialogProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [open, setOpen] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [slotInputs, setSlotInputs] = useState<Record<string, SlotInputState>>(() =>
    slots.reduce<Record<string, SlotInputState>>((acc, slot) => {
      acc[slot.id] = {
        data: slot.data_confirmada ?? "",
        hora: slot.hora_confirmada?.slice(0, 5) ?? "",
      };
      return acc;
    }, {}),
  );

  async function confirmarAceitacao() {
    setLoading(true);
    setFeedback(null);

    try {
      const { error: aulaError } = await supabase
        .from("aulas")
        .update({
          estado: "aceite",
          notas_professor: mensagem.trim() || null,
          motivo_rejeicao: null,
        })
        .eq("id", aulaId);

      if (aulaError) {
        throw aulaError;
      }

      const slotUpdates = Object.entries(slotInputs).filter(
        ([, values]) => values.data.trim() || values.hora.trim(),
      );

      if (slotUpdates.length > 0) {
        const updateResults = await Promise.all(
          slotUpdates.map(([slotId, values]) =>
            supabase
              .from("aula_slots")
              .update({
                data_confirmada: values.data || null,
                hora_confirmada: values.hora || null,
              })
              .eq("id", slotId)
              .eq("aula_id", aulaId),
          ),
        );

        const firstError = updateResults.find((result) => result.error)?.error;
        if (firstError) {
          throw firstError;
        }
      }

      setFeedback("Pedido aceite com sucesso.");
      setOpen(false);
      router.refresh();
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Nao foi possivel aceitar o pedido.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {feedback ? (
        <div className="mb-2 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {feedback}
        </div>
      ) : null}

      <Button size="sm" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border bg-background p-5 shadow-xl">
            <h3 className="text-lg font-semibold">Confirmar aceitacao</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Podes confirmar datas agora ou deixar para mais tarde.
            </p>

            <div className="mt-4 space-y-3">
              {slots.map((slot) => (
                <div key={slot.id} className="rounded-lg border p-3">
                  <p className="text-sm font-medium">
                    {slot.dia_semana} - {slot.periodo}
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label>Data</Label>
                      <Input
                        type="date"
                        value={slotInputs[slot.id]?.data ?? ""}
                        onChange={(event) =>
                          setSlotInputs((prev) => ({
                            ...prev,
                            [slot.id]: {
                              ...(prev[slot.id] ?? { data: "", hora: "" }),
                              data: event.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Hora</Label>
                      <Input
                        type="time"
                        value={slotInputs[slot.id]?.hora ?? ""}
                        onChange={(event) =>
                          setSlotInputs((prev) => ({
                            ...prev,
                            [slot.id]: {
                              ...(prev[slot.id] ?? { data: "", hora: "" }),
                              hora: event.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1">
              <Label htmlFor={`mensagem-${aulaId}`}>Mensagem para o estudante (opcional)</Label>
              <Textarea
                id={`mensagem-${aulaId}`}
                placeholder="Ex: Obrigado pelo pedido. Vamos confirmar os detalhes em breve."
                value={mensagem}
                onChange={(event) => setMensagem(event.target.value)}
              />
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
                Cancelar
              </Button>
              <Button onClick={confirmarAceitacao} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    A confirmar...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="size-4" />
                    Confirmar aceitacao
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
