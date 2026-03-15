"use client";

import { useEffect, useMemo, useRef } from "react";
import { MensagemBubble } from "@/components/chat/mensagem-bubble";
import type { ChatMensagem } from "@/lib/chat";
import { formatSeparadorDia, getMensagemDiaKey } from "@/lib/chat";

interface MensagensListaProps {
  mensagens: ChatMensagem[];
  userId: string;
}

export function MensagensLista({ mensagens, userId }: MensagensListaProps) {
  const endRef = useRef<HTMLDivElement | null>(null);

  const mensagensAgrupadas = useMemo(() => {
    const grupos: Array<{ key: string; label: string; mensagens: ChatMensagem[] }> = [];

    for (const mensagem of mensagens) {
      const key = getMensagemDiaKey(mensagem.created_at);
      const label = formatSeparadorDia(mensagem.created_at);
      const grupoExistente = grupos.find((item) => item.key === key);

      if (!grupoExistente) {
        grupos.push({ key, label, mensagens: [mensagem] });
      } else {
        grupoExistente.mensagens.push(mensagem);
      }
    }

    return grupos;
  }, [mensagens]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensagens]);

  if (mensagens.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-4 text-center text-sm text-muted-foreground">
        Ainda não há mensagens nesta conversa. Envia a primeira mensagem.
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto px-3 py-4 md:px-5">
      <div className="space-y-4">
        {mensagensAgrupadas.map((grupo) => (
          <div key={grupo.key} className="space-y-3">
            <div className="flex justify-center">
              <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">{grupo.label}</span>
            </div>
            <div className="space-y-2">
              {grupo.mensagens.map((mensagem) => (
                <MensagemBubble
                  key={mensagem.id}
                  mensagem={mensagem}
                  minhaMensagem={mensagem.remetente_id === userId}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div ref={endRef} />
    </div>
  );
}
