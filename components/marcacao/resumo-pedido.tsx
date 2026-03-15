"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ResumoPedidoProps {
  professor: string;
  disciplina: string;
  slots: { dia_semana: string; periodo: string }[];
  formato: "Presencial" | "Online";
  precoPorAulaKz: number;
}

export function ResumoPedido({
  professor,
  disciplina,
  slots,
  formato,
  precoPorAulaKz,
}: ResumoPedidoProps) {
  const totalAulas = slots.length;
  const totalKz = totalAulas * precoPorAulaKz;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumo do pedido</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p>
          <span className="text-muted-foreground">Professor:</span> {professor}
        </p>
        <p>
          <span className="text-muted-foreground">Disciplina:</span> {disciplina}
        </p>
        <div>
          <p className="text-muted-foreground">Horários seleccionados:</p>
          <ul className="mt-1 space-y-1">
            {slots.map((slot, index) => (
              <li key={`${slot.dia_semana}-${slot.periodo}-${index}`}>
                {slot.dia_semana} - {slot.periodo}
              </li>
            ))}
          </ul>
        </div>
        <p>
          <span className="text-muted-foreground">Formato:</span> {formato}
        </p>
        <p>
          <span className="text-muted-foreground">Subtotal por aula:</span>{" "}
          <span className="font-semibold">{precoPorAulaKz.toLocaleString("pt-AO")} Kz</span>
        </p>
        <p>
          <span className="text-muted-foreground">Total:</span>{" "}
          <span className="font-semibold">
            {totalAulas} aulas × {precoPorAulaKz.toLocaleString("pt-AO")} Kz ={" "}
            {totalKz.toLocaleString("pt-AO")} Kz
          </span>
        </p>
      </CardContent>
    </Card>
  );
}
