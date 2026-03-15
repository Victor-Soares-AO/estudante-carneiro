import {
  Star,
  BookOpen,
  MapPin,
  GraduationCap,
  BriefcaseBusiness,
  Users,
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { Explicador } from "@/lib/types/explicador";

function getInitials(nome: string) {
  return nome
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface PerfilHeaderProps {
  explicador: Explicador;
}

export function PerfilHeader({ explicador }: PerfilHeaderProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <Avatar className="size-24 shrink-0 sm:size-28">
          <AvatarImage src={explicador.foto} alt={explicador.nome} />
          <AvatarFallback className="text-2xl">
            {getInitials(explicador.nome)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {explicador.nome}
            </h1>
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
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-foreground">
                {explicador.avaliacao.toFixed(1)}
              </span>
              <span>({explicador.avaliacoes.length} avaliações)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <BookOpen className="size-4" />
              <span>{explicador.total_aulas} aulas</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="size-4" />
              <span>{explicador.total_estudantes} estudantes</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="size-4" />
              <span>{explicador.localizacao}</span>
            </div>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Sobre</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            {explicador.bio}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
          <div className="flex items-center gap-2 text-sm">
            <GraduationCap className="size-4 text-primary" />
            <span className="text-muted-foreground">{explicador.formacao}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <BriefcaseBusiness className="size-4 text-primary" />
            <span className="text-muted-foreground">
              {explicador.experiencia_anos} anos de experiência
            </span>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="text-lg font-semibold">Disciplinas</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {explicador.disciplinas_detalhadas.map((disc) => (
            <div
              key={disc.nome}
              className="rounded-lg border bg-muted/30 p-4"
            >
              <div className="mb-1.5">
                <Badge variant="secondary">{disc.nome}</Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {disc.descricao}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
