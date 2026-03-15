"use client";

import { Check } from "lucide-react";
import type { ChatMensagem } from "@/lib/chat";
import { cn } from "@/lib/utils";
import { formatHoraMensagem } from "@/lib/chat";

interface MensagemBubbleProps {
  mensagem: ChatMensagem;
  minhaMensagem: boolean;
}

export function MensagemBubble({ mensagem, minhaMensagem }: MensagemBubbleProps) {
  return (
    <div className={cn("flex", minhaMensagem ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm md:max-w-[70%]",
          minhaMensagem ? "rounded-br-sm bg-blue-600 text-white" : "rounded-bl-sm bg-muted text-foreground",
        )}
      >
        <p className="whitespace-pre-wrap break-words">{mensagem.conteudo}</p>
        <div
          className={cn(
            "mt-1.5 flex items-center justify-end gap-1 text-[11px]",
            minhaMensagem ? "text-blue-100" : "text-muted-foreground",
          )}
        >
          <span>{formatHoraMensagem(mensagem.created_at)}</span>
          {minhaMensagem ? <Check className={cn("size-3.5", mensagem.lida ? "text-sky-300" : "text-slate-200")} /> : null}
        </div>
      </div>
    </div>
  );
}
