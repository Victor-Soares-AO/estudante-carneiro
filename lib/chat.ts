import type { EstadoAula } from "@/lib/aulas";

export interface ChatParticipante {
  id: string;
  nome: string | null;
  avatar_url: string | null;
}

export interface ChatAulaMeta {
  id: string;
  estado: EstadoAula;
  disciplinas_catalogo: { nome: string | null } | { nome: string | null }[] | null;
}

export interface ChatMensagem {
  id: string;
  conversa_id: string;
  remetente_id: string;
  conteudo: string;
  lida: boolean;
  created_at: string;
}

export interface ChatConversa {
  id: string;
  aula_id: string;
  estudante_id: string;
  professor_id: string;
  created_at: string;
  ultima_mensagem_em: string | null;
  aulas: ChatAulaMeta | null;
  estudante: ChatParticipante | null;
  professor: ChatParticipante | null;
  ultimaMensagem?: Pick<ChatMensagem, "conteudo" | "created_at" | "remetente_id" | "lida"> | null;
  mensagensNaoLidas?: number;
}

export function getOutroParticipante(conversa: ChatConversa, userId: string): ChatParticipante | null {
  return conversa.estudante_id === userId ? conversa.professor : conversa.estudante;
}

export function getDisciplinaNome(conversa: ChatConversa): string {
  const disciplina = Array.isArray(conversa.aulas?.disciplinas_catalogo)
    ? conversa.aulas?.disciplinas_catalogo[0]
    : conversa.aulas?.disciplinas_catalogo;
  return disciplina?.nome?.trim() || "Disciplina";
}

export function truncateMessage(content: string, maxChars = 40): string {
  if (content.length <= maxChars) return content;
  return `${content.slice(0, maxChars - 1)}…`;
}

export function formatHoraMensagem(dateIso: string): string {
  return new Date(dateIso).toLocaleTimeString("pt-AO", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTempoConversa(dateIso: string): string {
  const date = new Date(dateIso);
  const diffMs = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < hour) {
    const minutes = Math.max(1, Math.floor(diffMs / minute));
    return `há ${minutes} min`;
  }

  if (diffMs < day) {
    const hours = Math.max(1, Math.floor(diffMs / hour));
    return `há ${hours} h`;
  }

  return date.toLocaleDateString("pt-AO", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

export function formatSeparadorDia(dateIso: string): string {
  const date = new Date(dateIso);
  const now = new Date();
  const hoje = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const ontem = new Date(hoje);
  ontem.setDate(hoje.getDate() - 1);
  const dataMensagem = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (dataMensagem.getTime() === hoje.getTime()) return "Hoje";
  if (dataMensagem.getTime() === ontem.getTime()) return "Ontem";

  return date.toLocaleDateString("pt-AO", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function getMensagemDiaKey(dateIso: string): string {
  const date = new Date(dateIso);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
