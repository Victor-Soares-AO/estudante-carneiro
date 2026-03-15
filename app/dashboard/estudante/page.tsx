import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, Clock3, CreditCard, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/server";

type EstadoAula = "pendente" | "aceite" | "rejeitado" | "cancelado" | "concluido";

interface AulaDashboardItem {
  id: string;
  estado: EstadoAula;
  total_slots: number;
  formato: "Presencial" | "Online";
  created_at: string;
  professor_perfis:
    | {
        profiles: { nome: string | null; avatar_url: string | null } | null;
      }
    | {
        profiles: { nome: string | null; avatar_url: string | null } | null;
      }[]
    | null;
  disciplinas_catalogo: { nome: string | null } | { nome: string | null }[] | null;
  pagamentos: { valor: number; estado: string } | { valor: number; estado: string }[] | null;
  aula_slots:
    | {
        dia_semana: string;
        periodo: string;
      }[]
    | null;
}

function badgeEstado(estado: EstadoAula) {
  if (estado === "pendente") return "bg-amber-500/10 text-amber-700";
  if (estado === "aceite") return "bg-emerald-500/10 text-emerald-700";
  if (estado === "rejeitado") return "bg-red-500/10 text-red-700";
  if (estado === "cancelado") return "bg-slate-500/10 text-slate-700";
  return "bg-blue-500/10 text-blue-700";
}

export default async function DashboardEstudantePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?tab=login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("nome, role, avatar_url")
    .eq("id", user.id)
    .single();

  const profileData = profile as {
    nome: string | null;
    role: "estudante" | "professor";
    avatar_url: string | null;
  } | null;

  if (!profileData || profileData.role !== "estudante") {
    redirect("/dashboard");
  }

  const { data: aulas } = await supabase
    .from("aulas")
    .select(
      `
        id,
        estado,
        total_slots,
        formato,
        created_at,
        professor_perfis(
          profiles(nome, avatar_url)
        ),
        disciplinas_catalogo(nome),
        pagamentos(valor, estado),
        aula_slots(dia_semana, periodo)
      `,
    )
    .eq("estudante_id", user.id)
    .order("created_at", { ascending: false })
    .returns<AulaDashboardItem[]>();

  const lista = aulas ?? [];
  const recentes = lista.slice(0, 5);
  const pendentes = lista.filter((aula) => aula.estado === "pendente").length;
  const realizadas = lista.filter((aula) => aula.estado === "concluido").length;
  const totalGasto = lista.reduce((acc, aula) => {
    const pagamento = Array.isArray(aula.pagamentos) ? aula.pagamentos[0] : aula.pagamentos;
    if (!pagamento || pagamento.estado !== "pago") return acc;
    return acc + pagamento.valor;
  }, 0);

  const nome = profileData.nome?.trim() || "Estudante";
  const iniciais = nome
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="mx-auto min-h-full w-full max-w-6xl pb-12">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src={profileData.avatar_url ?? undefined} alt={nome} />
          <AvatarFallback>{iniciais}</AvatarFallback>
        </Avatar>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Olá, {nome}!</h1>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Aqui estão os teus pedidos de aula.</p>

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock3 className="size-4" />
              <span className="text-sm">Aulas pendentes</span>
            </div>
            <p className="mt-2 text-3xl font-bold">{pendentes}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CheckCircle2 className="size-4" />
              <span className="text-sm">Aulas realizadas</span>
            </div>
            <p className="mt-2 text-3xl font-bold">{realizadas}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CreditCard className="size-4" />
              <span className="text-sm">Total gasto</span>
            </div>
            <p className="mt-2 text-3xl font-bold">{totalGasto.toLocaleString("pt-AO")} Kz</p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Aulas recentes</h2>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" asChild>
              <Link href="/dashboard/estudante/aulas">Ver todas as aulas</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/">Encontrar explicador</Link>
            </Button>
          </div>
        </div>

        {recentes.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentes.map((aula) => {
              const professorPerfil = Array.isArray(aula.professor_perfis)
                ? aula.professor_perfis[0]
                : aula.professor_perfis;
              const professorNome = professorPerfil?.profiles?.nome?.trim() || "Professor";
              const disciplina = Array.isArray(aula.disciplinas_catalogo)
                ? aula.disciplinas_catalogo[0]
                : aula.disciplinas_catalogo;
              const primeiroSlot = aula.aula_slots?.[0];
              return (
                <Card key={aula.id} className="h-full">
                  <CardHeader className="flex-row items-center justify-between gap-3 space-y-0 pb-2">
                    <CardTitle className="text-base">{professorNome}</CardTitle>
                    <Badge className={badgeEstado(aula.estado)}>{aula.estado}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm text-muted-foreground">
                    <p className="flex items-center gap-1">
                      <BookOpen className="size-4" />
                      {disciplina?.nome ?? "Disciplina"}
                    </p>
                    <p>
                      {aula.total_slots > 1
                        ? `${aula.total_slots} aulas`
                        : primeiroSlot
                          ? `${primeiroSlot.dia_semana} - ${primeiroSlot.periodo}`
                          : "Horário por definir"}{" "}
                      ({aula.formato})
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">Ainda não tens pedidos de aula.</p>
            </CardContent>
          </Card>
        )}
      </section>
    </main>
  );
}
