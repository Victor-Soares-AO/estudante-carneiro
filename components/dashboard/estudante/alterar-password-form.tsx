"use client";

import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function AlterarPasswordForm() {
  const supabase = useMemo(() => createClient(), []);
  const [actual, setActual] = useState("");
  const [nova, setNova] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  function validar() {
    if (nova.length < 8) return "A nova password deve ter no mínimo 8 caracteres.";
    if (nova === actual) return "A nova password deve ser diferente da password actual.";
    if (confirmacao !== nova) return "A confirmação da nova password não coincide.";
    return null;
  }

  async function alterarPassword() {
    setErro(null);
    setSucesso(null);
    const erroValidacao = validar();
    if (erroValidacao) {
      setErro(erroValidacao);
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: nova });
    if (error) {
      setErro(error.message || "Não foi possível actualizar a password.");
      setLoading(false);
      return;
    }

    setSucesso("Password alterada com sucesso.");
    setActual("");
    setNova("");
    setConfirmacao("");
    setLoading(false);
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label htmlFor="password-actual">Password actual</Label>
        <Input
          id="password-actual"
          type="password"
          value={actual}
          onChange={(event) => setActual(event.target.value)}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="password-nova">Nova password</Label>
        <Input id="password-nova" type="password" value={nova} onChange={(event) => setNova(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="password-confirmar">Confirmar nova password</Label>
        <Input
          id="password-confirmar"
          type="password"
          value={confirmacao}
          onChange={(event) => setConfirmacao(event.target.value)}
        />
      </div>

      <Button onClick={alterarPassword} disabled={loading || !actual || !nova || !confirmacao}>
        {loading ? <Loader2 className="size-4 animate-spin" /> : null}
        Guardar password
      </Button>

      {erro ? <p className="text-sm text-destructive">{erro}</p> : null}
      {sucesso ? <p className="text-sm text-emerald-700">{sucesso}</p> : null}
    </div>
  );
}
