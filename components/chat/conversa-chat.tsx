"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { ConversaHeader } from "@/components/chat/conversa-header";
import { InputMensagem } from "@/components/chat/input-mensagem";
import { MensagensLista } from "@/components/chat/mensagens-lista";
import { useMensagensRealtime } from "@/hooks/use-mensagens-realtime";
import type { ChatConversa, ChatMensagem } from "@/lib/chat";
import { getDisciplinaNome, getOutroParticipante } from "@/lib/chat";

interface ConversaChatProps {
  conversa: ChatConversa;
  initialMensagens: ChatMensagem[];
  userId: string;
  aulaHref: string;
  showBackButton?: boolean;
}

export function ConversaChat({
  conversa,
  initialMensagens,
  userId,
  aulaHref,
  showBackButton = false,
}: ConversaChatProps) {
  const [erro, setErro] = useState<string | null>(null);

  const outro = useMemo(() => getOutroParticipante(conversa, userId), [conversa, userId]);
  const nomeOutro = outro?.nome?.trim() || "Utilizador";

  const { mensagens, aLigar, aEnviar, enviarMensagem } = useMensagensRealtime({
    conversaId: conversa.id,
    userId,
    aulaId: conversa.aula_id,
    initialMensagens,
  });

  async function handleEnviar(texto: string) {
    setErro(null);
    const result = await enviarMensagem(texto);
    if (!result.ok) {
      setErro(result.error ?? "Erro ao enviar mensagem.");
    }
  }

  return (
    <section className="flex h-full min-h-[70vh] flex-col rounded-xl border bg-background">
      <ConversaHeader
        nomeOutro={nomeOutro}
        avatarOutro={outro?.avatar_url ?? null}
        disciplina={getDisciplinaNome(conversa)}
        estadoAula={conversa.aulas?.estado ?? "aceite"}
        aulaHref={aulaHref}
        showBackButton={showBackButton}
      />

      {aLigar ? (
        <div className="flex items-center gap-2 border-b px-4 py-2 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" />
          A ligar...
        </div>
      ) : null}

      {erro ? (
        <div className="mx-3 mt-3 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 md:mx-4">
          <AlertCircle className="size-4" />
          {erro}
        </div>
      ) : null}

      <div className="min-h-0 flex-1">
        <MensagensLista mensagens={mensagens} userId={userId} />
      </div>

      <InputMensagem
        onEnviar={handleEnviar}
        disabled={conversa.aulas?.estado === "concluido"}
        placeholder={aEnviar ? "A enviar..." : "Escreve uma mensagem..."}
      />
    </section>
  );
}
