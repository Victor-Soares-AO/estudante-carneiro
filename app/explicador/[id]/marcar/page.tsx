import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FluxoMarcacao } from "@/components/marcacao/fluxo-marcacao";
import { createClient } from "@/lib/supabase/server";
import type { DiaSemana, Periodo } from "@/lib/professores";

interface PageProps {
  params: Promise<{ id: string }>;
}

interface ProfessorMarcacaoRaw {
  id: string;
  formato: "Presencial" | "Online" | "Ambos" | null;
  preco_hora: number | null;
  profiles: { nome: string | null } | { nome: string | null }[] | null;
  professor_disciplinas:
    | {
        disciplina_id: string;
        descricao: string | null;
        disciplinas_catalogo: { nome: string | null } | { nome: string | null }[] | null;
      }[]
    | null;
  disponibilidade:
    | {
        dia_semana: DiaSemana;
        periodo: Periodo;
      }[]
    | null;
}

export default async function MarcarAulaPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/auth?tab=login&redirect=${encodeURIComponent(`/explicador/${id}/marcar`)}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role === "professor") {
    redirect("/dashboard/professor");
  }

  const { data } = await supabase
    .from("professor_perfis")
    .select(
      `
        id,
        formato,
        preco_hora,
        profiles:profiles!professor_perfis_id_fkey(nome),
        professor_disciplinas(
          disciplina_id,
          descricao,
          disciplinas_catalogo(nome)
        ),
        disponibilidade(dia_semana, periodo)
      `,
    )
    .eq("id", id)
    .eq("visivel", true)
    .maybeSingle();

  const professorRaw = data as ProfessorMarcacaoRaw | null;

  if (!professorRaw) {
    notFound();
  }

  const profileData = Array.isArray(professorRaw.profiles)
    ? professorRaw.profiles[0]
    : professorRaw.profiles;
  const professorNome = profileData?.nome?.trim() || "Professor";
  const professorFormato = professorRaw.formato ?? "Online";
  const precoHora = professorRaw.preco_hora ?? 0;

  const disciplinas =
    professorRaw.professor_disciplinas
      ?.map((item) => {
        const disciplina = Array.isArray(item.disciplinas_catalogo)
          ? item.disciplinas_catalogo[0]
          : item.disciplinas_catalogo;
        const nome = disciplina?.nome?.trim();
        if (!nome) return null;
        return {
          id: item.disciplina_id,
          nome,
          descricao: item.descricao?.trim() || "Descrição não informada.",
        };
      })
      .filter((item): item is { id: string; nome: string; descricao: string } => !!item) ?? [];

  if (disciplinas.length === 0) {
    notFound();
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <nav className="mb-6 flex items-center gap-1 text-sm text-muted-foreground">
        <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground" asChild>
          <Link href="/">Home</Link>
        </Button>
        <ChevronRight className="size-3.5" />
        <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground" asChild>
          <Link href={`/explicador/${id}`}>{professorNome}</Link>
        </Button>
        <ChevronRight className="size-3.5" />
        <span className="font-medium text-foreground">Marcar aula</span>
      </nav>

      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Marcar aula</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Completa os passos para enviar o teu pedido ao explicador.
      </p>

      <div className="mt-6">
        <FluxoMarcacao
          professorId={id}
          professorNome={professorNome}
          professorFormato={professorFormato}
          precoHora={precoHora}
          disciplinas={disciplinas}
          disponibilidade={professorRaw.disponibilidade ?? []}
        />
      </div>
    </main>
  );
}
