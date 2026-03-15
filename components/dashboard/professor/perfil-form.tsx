"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { AvatarUpload } from "@/components/dashboard/professor/avatar-upload";
import {
  FormacoesForm,
  type FormacaoItem,
} from "@/components/dashboard/professor/formacoes-form";
import {
  DisciplinasForm,
  type DisciplinaCatalogoItem,
  type DisciplinaSelecionada,
} from "@/components/dashboard/professor/disciplinas-form";
import { DisponibilidadeForm } from "@/components/dashboard/professor/disponibilidade-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "@/lib/supabase/client";
import { FORMATOS_AULA, calcularExperiencia, type DiaSemana, type Periodo } from "@/lib/professores";
import { cn } from "@/lib/utils";

interface PerfilFormProps {
  userId: string;
  nomeInicial: string;
  avatarUrlInicial: string | null;
  perfilInicial: {
    bio: string | null;
    ano_inicio_carreira: number | null;
    preco_hora: number | null;
    formato: "Presencial" | "Online" | "Ambos" | null;
    localizacao: string | null;
  } | null;
  formacoesIniciais: FormacaoItem[];
  catalogoDisciplinasInicial: DisciplinaCatalogoItem[];
  disciplinasSelecionadasIniciais: DisciplinaSelecionada[];
  disponibilidadeInicial: { dia_semana: DiaSemana; periodo: Periodo }[];
}

const BIO_MAX = 300;

export function PerfilForm({
  userId,
  nomeInicial,
  avatarUrlInicial,
  perfilInicial,
  formacoesIniciais,
  catalogoDisciplinasInicial,
  disciplinasSelecionadasIniciais,
  disponibilidadeInicial,
}: PerfilFormProps) {
  const anoAtual = new Date().getFullYear();
  const supabase = useMemo(() => createClient(), []);

  const [nome, setNome] = useState(nomeInicial);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(avatarUrlInicial);
  const [bio, setBio] = useState(perfilInicial?.bio ?? "");
  const [localizacao, setLocalizacao] = useState(perfilInicial?.localizacao ?? "");
  const [anoInicio, setAnoInicio] = useState<number | null>(perfilInicial?.ano_inicio_carreira ?? null);
  const [precoHora, setPrecoHora] = useState<number | null>(perfilInicial?.preco_hora ?? null);
  const [formato, setFormato] = useState<"Presencial" | "Online" | "Ambos">(
    perfilInicial?.formato ?? "Online",
  );

  const [formacoes, setFormacoes] = useState<FormacaoItem[]>(formacoesIniciais);
  const [novaFormacao, setNovaFormacao] = useState<FormacaoItem>({
    grau: "Licenciatura",
    curso: "",
    instituicao: "",
    ano_conclusao: null,
  });

  const [catalogoDisciplinas, setCatalogoDisciplinas] = useState<DisciplinaCatalogoItem[]>(
    catalogoDisciplinasInicial,
  );
  const [disciplinasSelecionadas, setDisciplinasSelecionadas] =
    useState<DisciplinaSelecionada[]>(disciplinasSelecionadasIniciais);

  const [disponibilidade, setDisponibilidade] =
    useState<{ dia_semana: DiaSemana; periodo: Periodo }[]>(disponibilidadeInicial);

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const experienciaPreview = calcularExperiencia(anoInicio);
  const bioRestante = BIO_MAX - bio.length;
  const podeFicarVisivel =
    !!nome.trim() &&
    !!bio.trim() &&
    !!localizacao.trim() &&
    !!anoInicio &&
    !!precoHora &&
    formacoes.length > 0 &&
    disciplinasSelecionadas.length > 0;

  function adicionarFormacao() {
    if (!novaFormacao.curso.trim() || !novaFormacao.instituicao.trim()) return;
    setFormacoes((prev) => [...prev, { ...novaFormacao }]);
    setNovaFormacao({
      grau: "Licenciatura",
      curso: "",
      instituicao: "",
      ano_conclusao: null,
    });
  }

  function removerFormacao(index: number) {
    setFormacoes((prev) => prev.filter((_, idx) => idx !== index));
  }

  function toggleDisciplina(disciplina: DisciplinaCatalogoItem) {
    setDisciplinasSelecionadas((prev) => {
      const existe = prev.some((item) => item.disciplina_id === disciplina.id);
      if (existe) {
        return prev.filter((item) => item.disciplina_id !== disciplina.id);
      }
      return [...prev, { disciplina_id: disciplina.id, descricao: "" }];
    });
  }

  function atualizarDescricaoDisciplina(disciplinaId: string, descricao: string) {
    setDisciplinasSelecionadas((prev) =>
      prev.map((item) =>
        item.disciplina_id === disciplinaId ? { ...item, descricao } : item,
      ),
    );
  }

  async function sugerirDisciplina(nomeDisciplina: string) {
    const nomeNormalizado = nomeDisciplina.trim();
    if (!nomeNormalizado) return;

    const { data, error } = await supabase
      .from("disciplinas_catalogo")
      .insert({
        nome: nomeNormalizado,
        area: "Outras",
        aprovada: false,
        sugerida_por: userId,
      })
      .select("id, nome, area, aprovada, sugerida_por")
      .single();

    if (error) {
      const { data: existente } = await supabase
        .from("disciplinas_catalogo")
        .select("id, nome, area, aprovada, sugerida_por")
        .ilike("nome", nomeNormalizado)
        .maybeSingle();

      if (!existente) {
        setFeedback({
          type: "error",
          message: "Não foi possível sugerir a disciplina.",
        });
        return;
      }

      setCatalogoDisciplinas((prev) => {
        if (prev.some((item) => item.id === existente.id)) return prev;
        return [...prev, existente as DisciplinaCatalogoItem];
      });

      setDisciplinasSelecionadas((prev) => {
        if (prev.some((item) => item.disciplina_id === existente.id)) return prev;
        return [...prev, { disciplina_id: existente.id, descricao: "" }];
      });
      return;
    }

    if (data) {
      const nova = data as DisciplinaCatalogoItem;
      setCatalogoDisciplinas((prev) => [...prev, nova]);
      setDisciplinasSelecionadas((prev) => [
        ...prev,
        { disciplina_id: nova.id, descricao: "" },
      ]);
    }
  }

  function toggleDisponibilidade(slot: { dia_semana: DiaSemana; periodo: Periodo }) {
    const key = `${slot.dia_semana}|${slot.periodo}`;
    setDisponibilidade((prev) => {
      const exists = prev.some(
        (item) => `${item.dia_semana}|${item.periodo}` === key,
      );
      if (exists) {
        return prev.filter((item) => `${item.dia_semana}|${item.periodo}` !== key);
      }
      return [...prev, slot];
    });
  }

  async function guardarPerfil() {
    setIsSaving(true);
    setFeedback(null);

    try {
      const visivel = podeFicarVisivel;

      const [{ error: profileError }, { error: professorError }] = await Promise.all([
        supabase
          .from("profiles")
          .update({ nome: nome.trim(), avatar_url: avatarUrl })
          .eq("id", userId),
        supabase.from("professor_perfis").upsert({
          id: userId,
          bio: bio.trim(),
          ano_inicio_carreira: anoInicio,
          preco_hora: precoHora,
          formato: formato,
          localizacao: localizacao.trim(),
          visivel,
        }),
      ]);

      if (profileError) throw profileError;
      if (professorError) throw professorError;

      const { error: limparFormacoesError } = await supabase
        .from("formacoes")
        .delete()
        .eq("professor_id", userId);
      if (limparFormacoesError) throw limparFormacoesError;

      if (formacoes.length > 0) {
        const { error: formacoesError } = await supabase.from("formacoes").insert(
          formacoes.map((item) => ({
            professor_id: userId,
            grau: item.grau,
            curso: item.curso.trim(),
            instituicao: item.instituicao.trim(),
            ano_conclusao: item.ano_conclusao,
          })),
        );
        if (formacoesError) throw formacoesError;
      }

      const { error: limparDisciplinasError } = await supabase
        .from("professor_disciplinas")
        .delete()
        .eq("professor_id", userId);
      if (limparDisciplinasError) throw limparDisciplinasError;

      if (disciplinasSelecionadas.length > 0) {
        const { error: disciplinasError } = await supabase
          .from("professor_disciplinas")
          .insert(
            disciplinasSelecionadas.map((item) => ({
              professor_id: userId,
              disciplina_id: item.disciplina_id,
              descricao: item.descricao.trim() || null,
            })),
          );
        if (disciplinasError) throw disciplinasError;
      }

      const { error: limparDisponibilidadeError } = await supabase
        .from("disponibilidade")
        .delete()
        .eq("professor_id", userId);
      if (limparDisponibilidadeError) throw limparDisponibilidadeError;

      if (disponibilidade.length > 0) {
        const { error: disponibilidadeError } = await supabase
          .from("disponibilidade")
          .insert(
            disponibilidade.map((item) => ({
              professor_id: userId,
              dia_semana: item.dia_semana,
              periodo: item.periodo,
            })),
          );
        if (disponibilidadeError) throw disponibilidadeError;
      }

      setFeedback({
        type: "success",
        message: visivel
          ? "Perfil guardado e visível para estudantes."
          : "Perfil guardado. Completa os requisitos mínimos para publicar.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Não foi possível guardar o perfil. Tenta novamente.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6 pb-24">
      <Tabs defaultValue="informacao" className="gap-4">
        <TabsList className="w-full justify-start overflow-auto">
          <TabsTrigger value="informacao">Informação básica</TabsTrigger>
          <TabsTrigger value="formacoes">Formações</TabsTrigger>
          <TabsTrigger value="disciplinas">Disciplinas</TabsTrigger>
          <TabsTrigger value="disponibilidade">Disponibilidade</TabsTrigger>
        </TabsList>

        <TabsContent value="informacao">
          <Card>
            <CardHeader>
              <CardTitle>Informação básica</CardTitle>
              <CardDescription>
                Estes dados aparecem no teu perfil público quando estiver visível.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <AvatarUpload
                userId={userId}
                nome={nome}
                avatarUrl={avatarUrl}
                onAvatarChange={setAvatarUrl}
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1.5 md:col-span-2">
                  <Label>Nome</Label>
                  <Input value={nome} onChange={(event) => setNome(event.target.value)} />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <Label>Bio</Label>
                  <textarea
                    value={bio}
                    maxLength={BIO_MAX}
                    onChange={(event) => setBio(event.target.value)}
                    placeholder="Conta um pouco sobre a tua experiência..."
                    className="min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                  <p className="text-right text-xs text-muted-foreground">
                    {bioRestante} caracteres restantes
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label>Localização</Label>
                  <Input
                    value={localizacao}
                    onChange={(event) => setLocalizacao(event.target.value)}
                    placeholder="Ex.: Luanda, Talatona"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Ano de início de carreira</Label>
                  <Input
                    type="number"
                    min={1970}
                    max={anoAtual}
                    value={anoInicio ?? ""}
                    onChange={(event) =>
                      setAnoInicio(
                        event.target.value === "" ? null : Number(event.target.value),
                      )
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {experienciaPreview} anos de experiência
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label>Preço por hora (Kz)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={precoHora ?? ""}
                    onChange={(event) =>
                      setPrecoHora(
                        event.target.value === "" ? null : Number(event.target.value),
                      )
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Formato das aulas</Label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {FORMATOS_AULA.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setFormato(item)}
                      className={cn(
                        "rounded-lg border p-3 text-left text-sm transition-colors",
                        formato === item
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-muted/50",
                      )}
                    >
                      <p className="font-medium">{item}</p>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="formacoes">
          <Card>
            <CardHeader>
              <CardTitle>Formações</CardTitle>
              <CardDescription>
                Adiciona as formações académicas e profissionais relevantes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormacoesForm
                formacoes={formacoes}
                draft={novaFormacao}
                onDraftChange={setNovaFormacao}
                onAdicionar={adicionarFormacao}
                onRemover={removerFormacao}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="disciplinas">
          <Card>
            <CardHeader>
              <CardTitle>Disciplinas</CardTitle>
              <CardDescription>
                Selecciona disciplinas e descreve como trabalhas cada uma.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DisciplinasForm
                catalogo={catalogoDisciplinas}
                selecionadas={disciplinasSelecionadas}
                onToggleDisciplina={toggleDisciplina}
                onDescricaoChange={atualizarDescricaoDisciplina}
                onSugerirDisciplina={sugerirDisciplina}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="disponibilidade">
          <Card>
            <CardHeader>
              <CardTitle>Disponibilidade</CardTitle>
              <CardDescription>
                Clica nas células para marcar quando podes dar aulas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DisponibilidadeForm
                disponibilidade={disponibilidade}
                onToggle={toggleDisponibilidade}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-5xl rounded-xl border bg-background/95 p-3 shadow-xl backdrop-blur supports-backdrop-filter:bg-background/70">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium">
              {podeFicarVisivel
                ? "Perfil pronto para publicação"
                : "Faltam dados para publicar o perfil"}
            </p>
            <p className="text-xs text-muted-foreground">
              Requisitos: info básica completa + 1 formação + 1 disciplina.
            </p>
          </div>
          <Button onClick={guardarPerfil} disabled={isSaving}>
            {isSaving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            Guardar perfil
          </Button>
        </div>
      </div>

      {feedback ? (
        <div
          className={cn(
            "fixed right-4 top-20 z-50 rounded-md border px-3 py-2 text-sm shadow-lg",
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"
              : "border-destructive/40 bg-destructive/10 text-destructive",
          )}
        >
          {feedback.message}
        </div>
      ) : null}
    </div>
  );
}
