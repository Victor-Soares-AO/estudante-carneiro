"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getEstadoBadgeClass, getEstadoLabel, type EstadoAula } from "@/lib/aulas";

interface ConversaHeaderProps {
  nomeOutro: string;
  avatarOutro: string | null;
  disciplina: string;
  estadoAula: EstadoAula;
  aulaHref: string;
  showBackButton?: boolean;
}

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((parte) => parte[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ConversaHeader({
  nomeOutro,
  avatarOutro,
  disciplina,
  estadoAula,
  aulaHref,
  showBackButton = false,
}: ConversaHeaderProps) {
  return (
    <header className="flex items-center gap-3 border-b px-4 py-3">
      {showBackButton ? (
        <Button variant="ghost" size="icon-sm" asChild className="md:hidden">
          <Link href="/dashboard/mensagens" aria-label="Voltar à lista de conversas">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
      ) : null}

      <Avatar>
        <AvatarImage src={avatarOutro ?? undefined} alt={nomeOutro} />
        <AvatarFallback>{getInitials(nomeOutro)}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{nomeOutro}</p>
        <p className="truncate text-xs text-muted-foreground">
          Aula de {disciplina} ·{" "}
          <Link href={aulaHref} className="underline underline-offset-2">
            ver detalhes
          </Link>
        </p>
      </div>

      <Badge className={getEstadoBadgeClass(estadoAula)}>{getEstadoLabel(estadoAula)}</Badge>
    </header>
  );
}
