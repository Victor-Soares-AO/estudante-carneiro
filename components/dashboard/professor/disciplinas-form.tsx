"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface DisciplinaCatalogoItem {
  id: string;
  nome: string;
  area: string;
  aprovada: boolean;
  sugerida_por: string | null;
}

export interface DisciplinaSelecionada {
  disciplina_id: string;
  descricao: string;
}

interface DisciplinasFormProps {
  catalogo: DisciplinaCatalogoItem[];
  selecionadas: DisciplinaSelecionada[];
  onToggleDisciplina: (disciplina: DisciplinaCatalogoItem) => void;
  onDescricaoChange: (disciplinaId: string, descricao: string) => void;
  onSugerirDisciplina: (nome: string) => Promise<void>;
}

export function DisciplinasForm({
  catalogo,
  selecionadas,
  onToggleDisciplina,
  onDescricaoChange,
  onSugerirDisciplina,
}: DisciplinasFormProps) {
  const [showSugestao, setShowSugestao] = useState(false);
  const [nomeSugestao, setNomeSugestao] = useState("");
  const [submittingSugestao, setSubmittingSugestao] = useState(false);

  const selecionadasMap = useMemo(
    () => new Map(selecionadas.map((item) => [item.disciplina_id, item.descricao])),
    [selecionadas],
  );

  const porArea = useMemo(() => {
    const grupos = new Map<string, DisciplinaCatalogoItem[]>();
    for (const item of catalogo) {
      const atual = grupos.get(item.area) ?? [];
      atual.push(item);
      grupos.set(item.area, atual);
    }
    return Array.from(grupos.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [catalogo]);

  async function submitSugestao() {
    const nome = nomeSugestao.trim();
    if (!nome) return;
    setSubmittingSugestao(true);
    try {
      await onSugerirDisciplina(nome);
      setNomeSugestao("");
      setShowSugestao(false);
    } finally {
      setSubmittingSugestao(false);
    }
  }

  return (
    <div className="space-y-4">
      {porArea.map(([area, disciplinas]) => (
        <div key={area} className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {area}
          </p>
          <div className="flex flex-wrap gap-2">
            {disciplinas.map((disciplina) => {
              const isSelected = selecionadasMap.has(disciplina.id);

              return (
                <button
                  key={disciplina.id}
                  type="button"
                  onClick={() => onToggleDisciplina(disciplina)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {disciplina.nome}
                </button>
              );
            })}
          </div>

          {disciplinas
            .filter((disciplina) => selecionadasMap.has(disciplina.id))
            .map((disciplina) => (
              <div key={`${disciplina.id}-descricao`} className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  Descrição para {disciplina.nome} (opcional)
                </p>
                <Input
                  value={selecionadasMap.get(disciplina.id) ?? ""}
                  onChange={(event) =>
                    onDescricaoChange(disciplina.id, event.target.value)
                  }
                  placeholder="Ex.: foco em preparação para exames..."
                />
              </div>
            ))}
        </div>
      ))}

      <div className="rounded-lg border border-dashed p-3">
        {showSugestao ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={nomeSugestao}
              onChange={(event) => setNomeSugestao(event.target.value)}
              placeholder="Nome da nova disciplina"
            />
            <Button
              type="button"
              onClick={submitSugestao}
              disabled={submittingSugestao || !nomeSugestao.trim()}
            >
              Submeter
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowSugestao(false)}
              disabled={submittingSugestao}
            >
              Cancelar
            </Button>
          </div>
        ) : (
          <Button type="button" variant="ghost" onClick={() => setShowSugestao(true)}>
            <Plus className="size-4" />
            Sugerir nova disciplina
          </Button>
        )}
      </div>
    </div>
  );
}
