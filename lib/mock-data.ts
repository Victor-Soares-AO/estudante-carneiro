export type Formato = "Presencial" | "Online" | "Ambos";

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
}

export const explicadores: Explicador[] = [
  {
    id: "1",
    nome: "André Muteka",
    foto: "https://i.pravatar.cc/150?img=11",
    disciplinas: ["Matemática", "Física"],
    preco_hora: 3500,
    avaliacao: 4.9,
    total_aulas: 248,
    formato: "Ambos",
    localizacao: "Luanda, Talatona",
    bio: "Licenciado em Engenharia pela UAN. Especialista em preparação para exames de acesso ao ensino superior.",
  },
  {
    id: "2",
    nome: "Cátia Fernandes",
    foto: "https://i.pravatar.cc/150?img=5",
    disciplinas: ["Inglês", "Português"],
    preco_hora: 2800,
    avaliacao: 4.8,
    total_aulas: 312,
    formato: "Online",
    localizacao: "Luanda, Maianga",
    bio: "Professora certificada com 7 anos de experiência. Foco em conversação e escrita académica.",
  },
  {
    id: "3",
    nome: "Manuel Lopes",
    foto: "https://i.pravatar.cc/150?img=15",
    disciplinas: ["Química", "Biologia"],
    preco_hora: 3000,
    avaliacao: 4.7,
    total_aulas: 180,
    formato: "Presencial",
    localizacao: "Luanda, Viana",
    bio: "Mestre em Ciências Naturais. Metodologia prática com resolução de exercícios do INIDE.",
  },
  {
    id: "4",
    nome: "Sofia Cabral",
    foto: "https://i.pravatar.cc/150?img=47",
    disciplinas: ["Matemática", "Estatística"],
    preco_hora: 4000,
    avaliacao: 5.0,
    total_aulas: 95,
    formato: "Online",
    localizacao: "Benguela, Centro",
    bio: "Doutoranda em Matemática Aplicada. Aulas personalizadas com material exclusivo.",
  },
  {
    id: "5",
    nome: "João Sebastião",
    foto: "https://i.pravatar.cc/150?img=33",
    disciplinas: ["História", "Geografia", "Filosofia"],
    preco_hora: 2500,
    avaliacao: 4.6,
    total_aulas: 210,
    formato: "Presencial",
    localizacao: "Luanda, Rangel",
    bio: "Professor do ensino médio com 10 anos de carreira. Apaixonado por humanidades e ciências sociais.",
  },
  {
    id: "6",
    nome: "Esperança Tomas",
    foto: "https://i.pravatar.cc/150?img=44",
    disciplinas: ["Francês", "Inglês"],
    preco_hora: 3200,
    avaliacao: 4.8,
    total_aulas: 156,
    formato: "Ambos",
    localizacao: "Luanda, Miramar",
    bio: "Formada em Línguas e Literaturas Modernas. Fluente em 4 idiomas, com estágio em Paris.",
  },
  {
    id: "7",
    nome: "Ricardo Ngola",
    foto: "https://i.pravatar.cc/150?img=60",
    disciplinas: ["Física", "Matemática", "Desenho Técnico"],
    preco_hora: 3800,
    avaliacao: 4.7,
    total_aulas: 134,
    formato: "Online",
    localizacao: "Luanda, Kilamba",
    bio: "Engenheiro civil com vasta experiência em preparação para exames técnicos e vestibulares.",
  },
  {
    id: "8",
    nome: "Nilza Pereira",
    foto: "https://i.pravatar.cc/150?img=49",
    disciplinas: ["Biologia", "Ciências Naturais"],
    preco_hora: 2700,
    avaliacao: 4.5,
    total_aulas: 89,
    formato: "Presencial",
    localizacao: "Huambo, Centro",
    bio: "Licenciada em Biologia Molecular. Aulas dinâmicas com uso de recursos visuais e laboratório.",
  },
];

export const disciplinasdisponiveis = [
  "Matemática",
  "Física",
  "Química",
  "Biologia",
  "Inglês",
  "Português",
  "Francês",
  "História",
  "Geografia",
  "Filosofia",
  "Estatística",
  "Desenho Técnico",
  "Ciências Naturais",
];
