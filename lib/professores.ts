import type { Explicador, Formato } from "@/lib/types/explicador";

export const DIAS_SEMANA = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
] as const;

export const PERIODOS = ["Manhã", "Tarde", "Noite"] as const;

export type DiaSemana = (typeof DIAS_SEMANA)[number];
export type Periodo = (typeof PERIODOS)[number];

export const GRAUS_FORMACAO = [
  "Licenciatura",
  "Mestrado",
  "Doutoramento",
  "Bacharelato",
  "Curso Técnico",
  "Outro",
] as const;

export const FORMATOS_AULA = ["Presencial", "Online", "Ambos"] as const;

export function calcularExperiencia(anoInicioCarreira: number | null | undefined) {
  if (!anoInicioCarreira) return 0;
  return Math.max(new Date().getFullYear() - anoInicioCarreira, 0);
}

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((parte) => parte[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

interface ProfessorPerfilRaw {
  id: string;
  bio: string | null;
  ano_inicio_carreira: number | null;
  preco_hora: number | null;
  formato: Formato | null;
  localizacao: string | null;
  profiles:
    | { nome: string | null; avatar_url: string | null }
    | { nome: string | null; avatar_url: string | null }[]
    | null;
  formacoes?: {
    grau: string;
    curso: string;
    instituicao: string;
    ano_conclusao: number | null;
  }[];
  professor_disciplinas?: {
    descricao: string | null;
    disciplinas_catalogo:
      | { nome: string | null }
      | { nome: string | null }[]
      | null;
  }[];
  disponibilidade?: {
    dia_semana: DiaSemana;
    periodo: Periodo;
  }[];
}

export function mapProfessorRawToExplicador(prof: ProfessorPerfilRaw): Explicador {
  const profile = Array.isArray(prof.profiles) ? prof.profiles[0] : prof.profiles;
  const nome = profile?.nome?.trim() || "Professor";

  const disciplinasDetalhadas =
    prof.professor_disciplinas
      ?.map((item) => {
        const disciplina = Array.isArray(item.disciplinas_catalogo)
          ? item.disciplinas_catalogo[0]
          : item.disciplinas_catalogo;
        const nomeDisciplina = disciplina?.nome?.trim();
        if (!nomeDisciplina) return null;
        return {
          nome: nomeDisciplina,
          descricao: item.descricao?.trim() || "Descrição não informada.",
        };
      })
      .filter((d): d is { nome: string; descricao: string } => d !== null) ?? [];

  const disponibilidadeMap = new Map<DiaSemana, Periodo[]>();
  for (const slot of prof.disponibilidade ?? []) {
    const periodos = disponibilidadeMap.get(slot.dia_semana) ?? [];
    if (!periodos.includes(slot.periodo)) {
      periodos.push(slot.periodo);
    }
    disponibilidadeMap.set(slot.dia_semana, periodos);
  }

  const disponibilidade = DIAS_SEMANA.map((dia) => ({
    dia,
    periodos: disponibilidadeMap.get(dia) ?? [],
  })).filter((slot) => slot.periodos.length > 0);

  const primeiraFormacao = prof.formacoes?.[0];
  const formacaoLabel = primeiraFormacao
    ? `${primeiraFormacao.grau} em ${primeiraFormacao.curso} — ${primeiraFormacao.instituicao}`
    : "Formação não informada";

  return {
    id: prof.id,
    nome,
    foto: profile?.avatar_url || "",
    disciplinas: disciplinasDetalhadas.map((d) => d.nome),
    preco_hora: prof.preco_hora ?? 0,
    avaliacao: 0,
    total_aulas: 0,
    formato: prof.formato ?? "Online",
    localizacao: prof.localizacao ?? "Localização não informada",
    bio: prof.bio ?? "Sem biografia.",
    formacao: formacaoLabel,
    experiencia_anos: calcularExperiencia(prof.ano_inicio_carreira),
    total_estudantes: 0,
    disciplinas_detalhadas: disciplinasDetalhadas,
    disponibilidade,
    avaliacoes: [],
  };
}

export function initialsFromName(nome: string) {
  return getInitials(nome);
}
