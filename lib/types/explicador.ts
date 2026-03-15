export type Formato = "Presencial" | "Online" | "Ambos";

export interface Avaliacao {
  nome: string;
  foto: string;
  nota: number;
  comentario: string;
  data: string;
}

export interface Disponibilidade {
  dia: string;
  periodos: ("Manhã" | "Tarde" | "Noite")[];
}

export interface DisciplinaDetalhada {
  nome: string;
  descricao: string;
}

export interface Explicador {
  id: string;
  nome: string;
  foto: string;
  disciplinas: string[];
  preco_hora: number;
  avaliacao: number;
  total_aulas: number;
  formato: Formato;
  localizacao: string;
  bio: string;
  formacao: string;
  experiencia_anos: number;
  total_estudantes: number;
  disciplinas_detalhadas: DisciplinaDetalhada[];
  disponibilidade: Disponibilidade[];
  avaliacoes: Avaliacao[];
}
