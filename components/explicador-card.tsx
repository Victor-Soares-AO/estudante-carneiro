import Link from "next/link";
import { MapPin, Star, BookOpen } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
} from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Explicador } from "@/lib/mock-data";

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface ExplicadorCardProps {
  explicador: Explicador;
}

export function ExplicadorCard({ explicador }: ExplicadorCardProps) {
  return (
    <Card className="transition-all duration-200 hover:shadow-md">
      <CardHeader>
        <div className="flex items-start gap-3">
          <Avatar className="size-12">
            <AvatarImage src={explicador.foto} alt={explicador.nome} />
            <AvatarFallback>{getInitials(explicador.nome)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate">{explicador.nome}</CardTitle>
            <CardDescription className="mt-0.5 flex items-center gap-1.5">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span className="font-medium text-foreground">
                {explicador.avaliacao.toFixed(1)}
              </span>
              <span>·</span>
              <BookOpen className="size-3" />
              <span>{explicador.total_aulas} aulas</span>
            </CardDescription>
          </div>
        </div>
        <CardAction>
          <Badge
            variant={
              explicador.formato === "Online"
                ? "default"
                : explicador.formato === "Presencial"
                  ? "outline"
                  : "secondary"
            }
            className={
              explicador.formato === "Online"
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : explicador.formato === "Presencial"
                  ? "border-orange-200 text-orange-700 dark:border-orange-800 dark:text-orange-400"
                  : ""
            }
          >
            {explicador.formato}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {explicador.bio}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {explicador.disciplinas.slice(0, 3).map((disciplina) => (
            <Badge key={disciplina} variant="secondary">
              {disciplina}
            </Badge>
          ))}
          {explicador.disciplinas.length > 3 && (
            <Badge variant="outline">
              +{explicador.disciplinas.length - 3}
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="justify-between">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5" />
          <span>{explicador.localizacao}</span>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm font-semibold">
            {explicador.preco_hora.toLocaleString("pt-AO")} Kz
            <span className="font-normal text-muted-foreground">/h</span>
          </p>
          <Button size="sm" render={<Link href="#" />}>
            Ver perfil
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
