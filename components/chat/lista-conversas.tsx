"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ChatConversa } from "@/lib/chat";
import { formatTempoConversa, getOutroParticipante, truncateMessage } from "@/lib/chat";

interface ListaConversasProps {
  conversas: ChatConversa[];
  conversaActivaId?: string;
  userId: string;
}

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((parte) => parte[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ListaConversas({ conversas, conversaActivaId, userId }: ListaConversasProps) {
  if (conversas.length === 0) {
    return (
      <div className="rounded-md border border-dashed px-3 py-4 text-sm text-muted-foreground">
        Nenhuma conversa ainda. As conversas abrem automaticamente quando uma aula é aceite.
      </div>
    );
  }

  return (
    <div className="space-y-1 overflow-y-auto">
      {conversas.map((conversa) => {
        const outro = getOutroParticipante(conversa, userId);
        const nome = outro?.nome?.trim() || "Utilizador";
        const mensagem = conversa.ultimaMensagem?.conteudo
          ? truncateMessage(conversa.ultimaMensagem.conteudo, 40)
          : "Sem mensagens ainda";
        const dataRef = conversa.ultimaMensagem?.created_at ?? conversa.ultima_mensagem_em ?? conversa.created_at;
        const unreadCount = conversa.mensagensNaoLidas ?? 0;
        const isActive = conversa.id === conversaActivaId;

        return (
          <Link
            key={conversa.id}
            href={`/dashboard/mensagens/${conversa.id}`}
            className={cn(
              "flex items-start gap-3 rounded-lg border border-l-2 px-3 py-2.5 transition-colors hover:bg-muted/50",
              isActive
                ? "border-l-blue-500 border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30"
                : "border-l-transparent",
            )}
          >
            <Avatar>
              <AvatarImage src={outro?.avatar_url ?? undefined} alt={nome} />
              <AvatarFallback>{getInitials(nome)}</AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium">{nome}</p>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">{formatTempoConversa(dataRef)}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-2">
                <p className="truncate text-xs text-muted-foreground">{mensagem}</p>
                {unreadCount > 0 ? (
                  <Badge className="ml-auto h-5 min-w-5 shrink-0 rounded-full bg-blue-600 px-1.5 text-[11px] text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Badge>
                ) : null}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
