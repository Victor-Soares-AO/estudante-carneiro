"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";

interface RejeitarDialogProps {
  aulaId: string;
  triggerLabel?: string;
}

export function RejeitarDialog({ aulaId, triggerLabel = "Rejeitar" }: RejeitarDialogProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [open, setOpen] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const motivoLimpo = motivo.trim();
  const isValid = motivoLimpo.length >= 10 && motivoLimpo.length <= 300;

  async function confirmarRejeicao() {
    if (!isValid) return;

    setLoading(true);
    setFeedback(null);
    try {
      const { error } = await supabase
        .from("aulas")
        .update({
          estado: "rejeitado",
          motivo_rejeicao: motivoLimpo,
        })
        .eq("id", aulaId);

      if (error) {
        throw error;
      }

      setFeedback("Pedido rejeitado com sucesso.");
      setOpen(false);
      router.refresh();
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Nao foi possivel rejeitar o pedido.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {feedback ? (
        <div className="mb-2 rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {feedback}
        </div>
      ) : null}

      <Button size="sm" variant="destructive" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl rounded-xl border bg-background p-5 shadow-xl">
            <h3 className="text-lg font-semibold">Rejeitar pedido</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Explica o motivo para o estudante perceber o que aconteceu.
            </p>

            <div className="mt-4 space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor={`motivo-${aulaId}`}>Motivo da rejeicao</Label>
                <span className="text-xs text-muted-foreground">{motivo.length}/300</span>
              </div>
              <Textarea
                id={`motivo-${aulaId}`}
                value={motivo}
                minLength={10}
                maxLength={300}
                placeholder="Ex: Neste periodo ja nao tenho disponibilidade."
                onChange={(event) => setMotivo(event.target.value)}
              />
              {!isValid && motivo.length > 0 ? (
                <p className="text-xs text-destructive">O motivo deve ter entre 10 e 300 caracteres.</p>
              ) : null}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={confirmarRejeicao}
                disabled={loading || !isValid}
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    A rejeitar...
                  </>
                ) : (
                  <>
                    <XCircle className="size-4" />
                    Confirmar rejeicao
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
