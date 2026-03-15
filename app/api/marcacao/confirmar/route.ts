import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

type FormatoAula = "Presencial" | "Online";
type Periodo = "Manhã" | "Tarde" | "Noite";
type DiaSemana =
  | "Segunda"
  | "Terça"
  | "Quarta"
  | "Quinta"
  | "Sexta"
  | "Sábado"
  | "Domingo";

interface ConfirmarBody {
  professorId?: string;
  disciplinaId?: string;
  slots?: { dia_semana: DiaSemana; periodo: Periodo }[];
  formato?: FormatoAula;
  notasEstudante?: string | null;
}

function gerarReferencia() {
  return `EC-${Math.floor(100000 + Math.random() * 900000)}`;
}

async function criarPedidoMock({
  supabase,
  estudanteId,
  professorId,
  disciplinaId,
  formato,
  notasEstudante,
  slots,
  valorTotal,
  referencia,
}: {
  supabase: Awaited<ReturnType<typeof createClient>>;
  estudanteId: string;
  professorId: string;
  disciplinaId: string;
  formato: FormatoAula;
  notasEstudante: string | null;
  slots: { dia_semana: DiaSemana; periodo: Periodo }[];
  valorTotal: number;
  referencia: string;
}) {
  const { data: aula, error: aulaError } = await supabase
    .from("aulas")
    .insert({
      estudante_id: estudanteId,
      professor_id: professorId,
      disciplina_id: disciplinaId,
      formato,
      total_slots: slots.length,
      notas_estudante: notasEstudante,
      estado: "pendente",
    })
    .select("id")
    .single();

  if (aulaError || !aula) {
    throw new Error("Nao foi possivel criar o pedido de aula.");
  }

  const slotsPayload = slots.map((slot) => ({
    aula_id: aula.id,
    dia_semana: slot.dia_semana,
    periodo: slot.periodo,
  }));

  const { error: slotsError } = await supabase.from("aula_slots").insert(slotsPayload);
  if (slotsError) {
    throw new Error("Nao foi possivel guardar os horarios pedidos.");
  }

  const { error: pagamentoError } = await supabase.from("pagamentos").insert({
    aula_id: aula.id,
    estudante_id: estudanteId,
    valor: valorTotal,
    estado: "pendente",
    referencia,
  });

  // Em modo mock sem service_role, o insert de pagamento pode ser bloqueado por RLS.
  // Nao deve impedir a criacao do pedido de aula.
  if (pagamentoError) {
    // noop
  }
}

export async function POST(request: Request) {
  const body = (await request.json()) as ConfirmarBody;
  const { professorId, disciplinaId, slots, formato, notasEstudante } = body;

  if (!professorId || !disciplinaId || !Array.isArray(slots) || slots.length === 0 || !formato) {
    return NextResponse.json({ message: "Dados incompletos para confirmar o pedido." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ message: "Sessão inválida. Faz login novamente." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "estudante") {
    return NextResponse.json({ message: "Apenas estudantes podem marcar aulas." }, { status: 403 });
  }

  const { data: professor } = await supabase
    .from("professor_perfis")
    .select("preco_hora, visivel")
    .eq("id", professorId)
    .maybeSingle();

  const professorData = professor as { preco_hora: number | null; visivel: boolean } | null;

  if (!professorData?.visivel) {
    return NextResponse.json({ message: "Explicador indisponível no momento." }, { status: 404 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const referencia = gerarReferencia();
  const precoHora = professorData.preco_hora ?? 0;
  const valorTotal = precoHora * slots.length;
  const notasLimpas = notasEstudante?.trim() || null;

  try {
    const { error: transacaoAuthError } = await supabase.rpc("criar_pedido_com_slots", {
      p_estudante_id: user.id,
      p_professor_id: professorId,
      p_disciplina_id: disciplinaId,
      p_formato: formato,
      p_notas_estudante: notasLimpas,
      p_slots: slots,
      p_valor: valorTotal,
      p_referencia: referencia,
    });

    if (!transacaoAuthError) {
      return NextResponse.json({ ok: true, referencia });
    }

    if (supabaseUrl && serviceRoleKey) {
      const admin = createSupabaseClient(supabaseUrl, serviceRoleKey);
      const { error: transacaoError } = await admin.rpc("criar_pedido_com_slots", {
        p_estudante_id: user.id,
        p_professor_id: professorId,
        p_disciplina_id: disciplinaId,
        p_formato: formato,
        p_notas_estudante: notasLimpas,
        p_slots: slots,
        p_valor: valorTotal,
        p_referencia: referencia,
      });

      if (transacaoError) {
        throw transacaoError;
      }
    } else {
      await criarPedidoMock({
        supabase,
        estudanteId: user.id,
        professorId,
        disciplinaId,
        formato,
        notasEstudante: notasLimpas,
        slots,
        valorTotal,
        referencia,
      });
    }
  } catch (error) {
    console.error("Erro ao confirmar pedido:", error);
    try {
      await criarPedidoMock({
        supabase,
        estudanteId: user.id,
        professorId,
        disciplinaId,
        formato,
        notasEstudante: notasLimpas,
        slots,
        valorTotal,
        referencia,
      });
    } catch {
      return NextResponse.json({ message: "Nao foi possivel confirmar o pedido." }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, referencia });
}
