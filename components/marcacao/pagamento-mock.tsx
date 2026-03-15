"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PagamentoMockProps {
  totalAulas: number;
  precoPorAulaKz: number;
  totalKz: number;
  loading: boolean;
  onConfirmar: () => void;
}

export function PagamentoMock({
  totalAulas,
  precoPorAulaKz,
  totalKz,
  loading,
  onConfirmar,
}: PagamentoMockProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pagamento (mock)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border bg-muted/30 p-3">
          <p className="text-sm text-muted-foreground">Total a pagar</p>
          <p className="text-sm text-muted-foreground">
            {totalAulas} aulas × {precoPorAulaKz.toLocaleString("pt-AO")} Kz/h ={" "}
            {totalKz.toLocaleString("pt-AO")} Kz
          </p>
          <p className="text-2xl font-bold">{totalKz.toLocaleString("pt-AO")} Kz</p>
        </div>

        <Button onClick={onConfirmar} disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              A processar...
            </>
          ) : (
            "Confirmar e pagar"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
