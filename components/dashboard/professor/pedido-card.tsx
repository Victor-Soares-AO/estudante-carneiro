import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AceitarDialog } from "@/components/dashboard/professor/aceitar-dialog";
import { RejeitarDialog } from "@/components/dashboard/professor/rejeitar-dialog";
import { formatRelativeTime, getEstadoBadgeClass, getEstadoLabel, type EstadoAula } from "@/lib/aulas";

interface PedidoSlot {
  id: string;
  dia_semana: string;
  periodo: string;
  data_confirmada: string | null;
  hora_confirmada: string | null;
}

interface PedidoCardProps {
  pedido: {
    id: string;
    estado: EstadoAula;
    formato: "Presencial" | "Online";
    total_slots: number;
    created_at: string;
    notas_estudante: string | null;
    estudante: {
      nome: string;
      avatar_url: string | null;
    };
    disciplina: string;
    valor_total: number;
    slots: PedidoSlot[];
  };
  className?: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function PedidoCard({ pedido, className }: PedidoCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={pedido.estudante.avatar_url ?? undefined} alt={pedido.estudante.nome} />
              <AvatarFallback>{getInitials(pedido.estudante.nome)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-base">{pedido.estudante.nome}</CardTitle>
              <p className="text-sm text-muted-foreground">{pedido.disciplina}</p>
            </div>
          </div>
          <Badge className={getEstadoBadgeClass(pedido.estado)}>{getEstadoLabel(pedido.estado)}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 text-sm">
        <div className="grid gap-1 text-muted-foreground">
          <p>
            Formato solicitado: <span className="text-foreground">{pedido.formato}</span>
          </p>
          <p>
            Total de slots: <span className="text-foreground">{pedido.total_slots}</span>
          </p>
          <p>
            Valor total: <span className="font-medium text-foreground">{pedido.valor_total.toLocaleString("pt-AO")} Kz</span>
          </p>
          <p>
            Data do pedido: <span className="text-foreground">{formatRelativeTime(pedido.created_at)}</span>
          </p>
        </div>

        {pedido.slots.length > 0 ? (
          <div className="rounded-md border bg-muted/30 p-3">
            <p className="font-medium text-foreground">Slots pedidos</p>
            <ul className="mt-1 space-y-1 text-muted-foreground">
              {pedido.slots.map((slot) => (
                <li key={slot.id}>
                  {slot.dia_semana} - {slot.periodo}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {pedido.notas_estudante ? (
          <div className="rounded-md border bg-muted/30 p-3">
            <p className="font-medium text-foreground">Notas do estudante</p>
            <p className="mt-1 text-muted-foreground">{pedido.notas_estudante}</p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2 pt-1">
          <Button asChild size="sm" variant="outline">
            <Link href={`/dashboard/professor/pedidos/${pedido.id}`}>Ver detalhes</Link>
          </Button>

          {pedido.estado === "pendente" ? (
            <>
              <AceitarDialog aulaId={pedido.id} slots={pedido.slots} />
              <RejeitarDialog aulaId={pedido.id} />
            </>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
