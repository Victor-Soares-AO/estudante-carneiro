"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-3 px-4 text-center">
      <AlertTriangle className="size-8 text-destructive" />
      <h2 className="text-xl font-semibold">Ocorreu um erro inesperado</h2>
      <p className="text-sm text-muted-foreground">{error.message || "Tenta novamente dentro de instantes."}</p>
      <Button onClick={reset}>Tentar novamente</Button>
    </main>
  );
}
