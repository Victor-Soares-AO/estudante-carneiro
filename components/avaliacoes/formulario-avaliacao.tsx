"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Estrelas, getNotaLabel } from "@/components/avaliacoes/estrelas";
import { createClient } from "@/lib/supabase/client";

interface FormularioAvaliacaoProps {
  aulaId: string;
  professorId: string;
  estudanteId: string;
}

export function FormularioAvaliacao({ aulaId, professorId, estudanteId }: FormularioAvaliacaoProps) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function submeter() {
    if (nota < 1 || nota > 5) {
      setFeedback({ type: "error", message: "Seleciona uma nota de 1 a 5 estrelas." });
      return;
    }

    setLoading(true);
    setFeedback(null);

    const { error } = await supabase.from("avaliacoes").insert({
      aula_id: aulaId,
      estudante_id: estudanteId,
      professor_id: professorId,
      nota,
      comentario: comentario.trim() || null,
    });

    if (error) {
      setFeedback({ type: "error", message: error.message || "Não foi possível enviar a avaliação." });
      setLoading(false);
      return;
    }

    setFeedback({ type: "success", message: "Avaliação enviada com sucesso." });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="space-y-2">
        <Label>Nota</Label>
        <div className="flex items-center gap-3">
          <Estrelas value={nota} readOnly={false} size="lg" onChange={setNota} />
          {nota > 0 ? <span className="text-sm text-muted-foreground">{getNotaLabel(nota)}</span> : null}
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="comentario-avaliacao">Comentário (opcional)</Label>
        <Textarea
          id="comentario-avaliacao"
          value={comentario}
          maxLength={500}
          onChange={(event) => setComentario(event.target.value)}
          placeholder="Partilha a tua experiência com este professor."
        />
        <p className="text-right text-xs text-muted-foreground">{comentario.length}/500</p>
      </div>

      <Button onClick={submeter} disabled={loading || nota < 1}>
        {loading ? <Loader2 className="size-4 animate-spin" /> : null}
        Enviar avaliação
      </Button>

      {feedback ? (
        <p className={feedback.type === "success" ? "text-sm text-emerald-700" : "text-sm text-destructive"}>
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
