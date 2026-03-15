import Link from "next/link";
import { AlertTriangle, ArrowRight, Eye, Clock3, BookOpenCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardProfessorPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: professorPerfil }] = await Promise.all([
    supabase.from("profiles").select("nome").eq("id", user!.id).single(),
    supabase.from("professor_perfis").select("visivel").eq("id", user!.id).single(),
  ]);

  const [{ count: pedidosPendentes }, { count: aulasConcluidas }] = await Promise.all([
    supabase
      .from("aulas")
      .select("id", { count: "exact", head: true })
      .eq("professor_id", user!.id)
      .eq("estado", "pendente"),
    supabase
      .from("aulas")
      .select("id", { count: "exact", head: true })
      .eq("professor_id", user!.id)
      .eq("estado", "concluido"),
  ]);
  const { data: rating } = await supabase
    .from("professor_rating")
    .select("media_avaliacao, total_avaliacoes")
    .eq("professor_id", user!.id)
    .maybeSingle();

  const nomeProfessor = profile?.nome || "Professor";
  const visivel = professorPerfil?.visivel ?? false;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border bg-card p-6 shadow-xs">
        <h1 className="text-2xl font-semibold tracking-tight">
          Olá, {nomeProfessor.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Acompanha o teu perfil e prepara-te para receber novos pedidos de aula.
        </p>
      </section>

      {!visivel ? (
        <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900 dark:bg-amber-950/20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 size-4 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-sm font-medium">O teu perfil ainda não está visível.</p>
                <p className="text-sm text-muted-foreground">
                  Completa os dados mínimos para apareceres na home pública.
                </p>
              </div>
            </div>
            <Button asChild>
              <Link href="/dashboard/professor/perfil">
                Completar perfil
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      ) : (
        <section className="flex justify-end">
          <Button asChild variant="outline">
            <Link href={`/explicador/${user!.id}`}>
              <Eye className="size-4" />
              Ver o meu perfil público
            </Link>
          </Button>
        </section>
      )}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pedidos pendentes</CardDescription>
            <CardTitle className="text-2xl">{pedidosPendentes ?? 0}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            <div className="flex items-center gap-2 text-sm">
              <Clock3 className="size-4" />
              Pedidos a aguardar resposta
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Aulas realizadas</CardDescription>
            <CardTitle className="text-2xl">{aulasConcluidas ?? 0}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            <div className="flex items-center gap-2 text-sm">
              <BookOpenCheck className="size-4" />
              Aulas com estado concluido
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avaliação média</CardDescription>
            <CardTitle className="text-2xl">
              {rating?.media_avaliacao ? rating.media_avaliacao.toFixed(1) : "—"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            <div className="flex items-center gap-2 text-sm">
              <Star className="size-4" />
              {rating?.total_avaliacoes ?? 0} avaliações recebidas
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
