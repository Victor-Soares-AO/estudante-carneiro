"use client";

import { useState } from "react";
import { SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface InputMensagemProps {
  onEnviar: (conteudo: string) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
}

export function InputMensagem({
  onEnviar,
  disabled = false,
  placeholder = "Escreve uma mensagem...",
}: InputMensagemProps) {
  const [conteudo, setConteudo] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  async function enviar() {
    const texto = conteudo.trim();
    if (!texto || disabled || aEnviar) return;

    setAEnviar(true);
    await onEnviar(texto);
    setAEnviar(false);
    setConteudo("");
  }

  return (
    <div className="border-t px-3 py-3 md:px-4">
      {disabled ? (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
          Esta conversa está encerrada.
        </p>
      ) : (
        <div className="flex items-end gap-2">
          <Textarea
            value={conteudo}
            onChange={(event) => setConteudo(event.target.value)}
            placeholder={placeholder}
            className="min-h-[44px] max-h-40 resize-none"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void enviar();
              }
            }}
          />
          <Button onClick={() => void enviar()} disabled={!conteudo.trim() || aEnviar} size="icon-sm">
            <SendHorizontal className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
