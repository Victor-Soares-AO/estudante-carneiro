"use client";

import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GRAUS_FORMACAO } from "@/lib/professores";

export interface FormacaoItem {
  id?: string;
  grau: string;
  curso: string;
  instituicao: string;
  ano_conclusao: number | null;
}

interface FormacoesFormProps {
  formacoes: FormacaoItem[];
  draft: FormacaoItem;
  onDraftChange: (next: FormacaoItem) => void;
  onAdicionar: () => void;
  onRemover: (index: number) => void;
}

export function FormacoesForm({
  formacoes,
  draft,
  onDraftChange,
  onAdicionar,
  onRemover,
}: FormacoesFormProps) {
  const anoAtual = new Date().getFullYear();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="space-y-1.5">
          <Label>Grau</Label>
          <Select
            value={draft.grau}
            onValueChange={(value) => onDraftChange({ ...draft, grau: value })}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona" />
            </SelectTrigger>
            <SelectContent>
              {GRAUS_FORMACAO.map((grau) => (
                <SelectItem key={grau} value={grau}>
                  {grau}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Curso</Label>
          <Input
            value={draft.curso}
            onChange={(event) =>
              onDraftChange({ ...draft, curso: event.target.value })
            }
            placeholder="Ex.: Engenharia Informática"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Instituição</Label>
          <Input
            value={draft.instituicao}
            onChange={(event) =>
              onDraftChange({ ...draft, instituicao: event.target.value })
            }
            placeholder="Ex.: UAN"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Ano</Label>
          <Input
            type="number"
            min={1970}
            max={anoAtual}
            value={draft.ano_conclusao ?? ""}
            onChange={(event) =>
              onDraftChange({
                ...draft,
                ano_conclusao:
                  event.target.value === "" ? null : Number(event.target.value),
              })
            }
            placeholder="2020"
          />
        </div>
      </div>

      <Button type="button" variant="outline" onClick={onAdicionar}>
        Adicionar
      </Button>

      {formacoes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Adiciona pelo menos 1 formação para publicares o perfil.
        </p>
      ) : (
        <div className="space-y-3">
          {formacoes.map((formacao, index) => (
            <Card key={formacao.id ?? `${formacao.curso}-${index}`} size="sm">
              <CardContent className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <Badge variant="secondary">{formacao.grau}</Badge>
                  <p className="font-medium">{formacao.curso}</p>
                  <p className="text-sm text-muted-foreground">
                    {formacao.instituicao}{" "}
                    {formacao.ano_conclusao ? `· ${formacao.ano_conclusao}` : ""}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onRemover(index)}
                >
                  <Trash2 className="size-4" />
                  <span className="sr-only">Remover formação</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
