import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

interface ConfirmacaoPageProps {
  searchParams: Promise<{ ref?: string }>;
}

export default async function ConfirmacaoMarcacaoPage({ searchParams }: ConfirmacaoPageProps) {
  const params = await searchParams;
  const referencia = params.ref ?? "N/D";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: pagamento } =
    user && referencia !== "N/D"
      ? await supabase
          .from("pagamentos")
          .select(
            `
              referencia,
              valor,
              aulas(
                total_slots,
                formato,
                aula_slots(dia_semana, periodo),
                disciplinas_catalogo(nome),
                professor_perfis(
                  profiles(nome)
                )
              )
            `,
          )
          .eq("estudante_id", user.id)
          .eq("referencia", referencia)
          .maybeSingle()
      : { data: null };

  const aula = (pagamento as { aulas?: unknown } | null)?.aulas as
    | {
        dia_semana: string;
        periodo: string;
        formato: string;
        total_slots: number;
        aula_slots: { dia_semana: string; periodo: string }[] | null;
        disciplinas_catalogo: { nome: string | null } | { nome: string | null }[] | null;
        professor_perfis:
          | { profiles: { nome: string | null } | null }
          | { profiles: { nome: string | null } | null }[]
          | null;
      }
    | undefined;
  const professorPerfil = aula
    ? Array.isArray(aula.professor_perfis)
      ? aula.professor_perfis[0]
      : aula.professor_perfis
    : null;
  const professorNome = professorPerfil?.profiles?.nome?.trim() || "Professor";
  const disciplina = aula
    ? Array.isArray(aula.disciplinas_catalogo)
      ? aula.disciplinas_catalogo[0]
      : aula.disciplinas_catalogo
    : null;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-4 py-24 sm:px-6 lg:px-8">
      <Card className="w-full">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2 text-emerald-600">
            <CheckCircle2 className="size-6" />
            <CardTitle>Pedido enviado com sucesso!</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            O professor será notificado e vais receber uma resposta em breve.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-muted/30 p-4 text-sm">
            <p>
              Referência de pagamento: <span className="font-semibold">{referencia}</span>
            </p>
            {aula ? (
              <div className="mt-2 space-y-1 text-muted-foreground">
                <p>Professor: {professorNome}</p>
                <p>Disciplina: {disciplina?.nome ?? "Disciplina"}</p>
                <p>{aula.total_slots} aula(s)</p>
                <ul className="ml-4 list-disc">
                  {(aula.aula_slots ?? []).map((slot, index) => (
                    <li key={`${slot.dia_semana}-${slot.periodo}-${index}`}>
                      {slot.dia_semana} - {slot.periodo}
                    </li>
                  ))}
                </ul>
                <p>Formato: {aula.formato}</p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild>
              <Link href="/dashboard/estudante/aulas">Ver os meus pedidos</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">Voltar à home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
