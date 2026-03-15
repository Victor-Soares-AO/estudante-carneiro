"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Estrelas } from "@/components/avaliacoes/estrelas";

export interface AvaliacaoListaItem {
  id: string;
  nome: string;
  avatar_url: string | null;
  nota: number;
  comentario: string | null;
  data: string;
  disciplina?: string | null;
}

interface ListaAvaliacoesProps {
  avaliacoes: AvaliacaoListaItem[];
  limit?: number;
  showDisciplina?: boolean;
}

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((n) => n[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(data: string) {
  return new Date(data).toLocaleDateString("pt-AO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function ListaAvaliacoes({ avaliacoes, limit = 5, showDisciplina = false }: ListaAvaliacoesProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? avaliacoes : avaliacoes.slice(0, limit);
  const canExpand = avaliacoes.length > limit;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <Card key={item.id} className="h-full">
            <CardContent className="space-y-3 pt-5">
              <div className="flex items-start gap-3">
                <Avatar>
                  <AvatarImage src={item.avatar_url ?? undefined} alt={item.nome} />
                  <AvatarFallback>{getInitials(item.nome)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.nome}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(item.data)}</p>
                </div>
              </div>

              <Estrelas value={item.nota} readOnly size="sm" />

              {showDisciplina && item.disciplina ? (
                <p className="text-xs text-muted-foreground">Disciplina: {item.disciplina}</p>
              ) : null}

              <p className="text-sm text-muted-foreground">
                {item.comentario?.trim() || "Sem comentário adicional."}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {canExpand ? (
        <Button variant="outline" size="sm" onClick={() => setExpanded((prev) => !prev)}>
          {expanded ? "Ver menos" : "Ver mais"}
        </Button>
      ) : null}
    </div>
  );
}
