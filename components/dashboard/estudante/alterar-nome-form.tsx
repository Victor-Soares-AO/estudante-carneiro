"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

interface AlterarNomeFormProps {
  userId: string;
  nomeAtual: string;
  nomeAlteradoEm: string | null;
}

function formatarDataExtenso(dataIso: string) {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dataIso));
}

export function AlterarNomeForm({ userId, nomeAtual, nomeAlteradoEm }: AlterarNomeFormProps) {
  const router = useRouter();
  const [nome, setNome] = useState(nomeAtual);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const supabase = useMemo(() => createClient(), []);

  const proximaData = nomeAlteradoEm
    ? new Date(new Date(nomeAlteradoEm).getTime() + 14 * 24 * 60 * 60 * 1000)
    : null;
  const podeAlterar = !proximaData || Date.now() >= proximaData.getTime();
  const tooltip = proximaData
    ? `Podes alterar o nome em ${formatarDataExtenso(proximaData.toISOString())}`
    : "";

  async function guardarNome() {
    if (!nome.trim() || !podeAlterar) return;
    setLoading(true);
    setFeedback(null);

    const { error } = await supabase.from("profiles").update({ nome: nome.trim() }).eq("id", userId);
    if (error) {
      setFeedback({ type: "error", message: "Não foi possível actualizar o nome." });
      setLoading(false);
      return;
    }

    setFeedback({ type: "success", message: "Nome actualizado com sucesso." });
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label htmlFor="novo-nome">Novo nome</Label>
        <Input id="novo-nome" value={nome} onChange={(event) => setNome(event.target.value)} />
      </div>

      <span title={!podeAlterar ? tooltip : ""} className="inline-block">
        <Button onClick={guardarNome} disabled={loading || !podeAlterar || !nome.trim()}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : null}
          Guardar nome
        </Button>
      </span>

      {feedback ? (
        <p className={feedback.type === "success" ? "text-sm text-emerald-700" : "text-sm text-destructive"}>
          {feedback.message}
        </p>
      ) : null}
      {!podeAlterar ? <p className="text-xs text-muted-foreground">{tooltip}</p> : null}
    </div>
  );
}
