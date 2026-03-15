"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  BookOpen,
  Users,
  BriefcaseBusiness,
  CalendarPlus,
  MessageCircle,
} from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import type { Explicador } from "@/lib/types/explicador";

interface PerfilSidebarProps {
  explicador: Explicador;
}

export function PerfilSidebar({ explicador }: PerfilSidebarProps) {
  const router = useRouter();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  async function handleMarcarAula() {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push(`/auth?tab=login&redirect=${encodeURIComponent(`/explicador/${explicador.id}/marcar`)}`);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .single();

    if (profile?.role === "professor") {
      setToastMessage("Precisas de uma conta de estudante para marcar aulas");
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }

    router.push(`/explicador/${explicador.id}/marcar`);
  }

  return (
    <div className="space-y-2">
      {toastMessage ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {toastMessage}
        </div>
      ) : null}
      <Card className="lg:sticky lg:top-24">
      <CardHeader className="pb-0">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Preço por hora</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">
            {explicador.preco_hora.toLocaleString("pt-AO")} Kz
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-center gap-2">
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
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" />
            {explicador.localizacao}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            size="lg"
            className="w-full"
            onClick={handleMarcarAula}
          >
            <CalendarPlus className="size-4" />
            Marcar aula
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => alert("Em breve")}
          >
            <MessageCircle className="size-4" />
            Enviar mensagem
          </Button>
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="size-4" />
              Total de aulas
            </span>
            <span className="font-medium">{explicador.total_aulas}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Users className="size-4" />
              Estudantes
            </span>
            <span className="font-medium">{explicador.total_estudantes}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <BriefcaseBusiness className="size-4" />
              Experiência
            </span>
            <span className="font-medium">
              {explicador.experiencia_anos} anos
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="justify-center border-t pt-4">
        <p className="text-xs text-muted-foreground">
          Pagamento após confirmação da aula
        </p>
      </CardFooter>
      </Card>
    </div>
  );
}
