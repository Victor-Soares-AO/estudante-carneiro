"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type UserRole = "estudante" | "professor";

interface SignupFormProps {
  redirectTo?: string;
}

export function SignupForm({ redirectTo }: SignupFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [role, setRole] = useState<UserRole>("estudante");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const destination = useMemo(() => {
    if (role === "professor") return "/dashboard/professor";
    return redirectTo?.startsWith("/") ? redirectTo : "/dashboard/estudante";
  }, [redirectTo, role]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (password.length < 6) {
      setError("A password deve ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirmarPassword) {
      setError("As passwords nao coincidem.");
      return;
    }

    setLoading(true);

    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth/callback`
        : undefined;

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          role,
          nome,
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (!data.session) {
      setSuccessMessage(
        "Conta criada. Confirma o teu email para concluir o acesso ao dashboard.",
      );
      setLoading(false);
      return;
    }

    router.replace(destination);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="signup-nome">Nome completo</Label>
        <Input
          id="signup-nome"
          type="text"
          value={nome}
          onChange={(event) => setNome(event.target.value)}
          placeholder="Ex.: Ana Silva"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setRole("estudante")}
          className={cn(
            "rounded-lg border p-3 text-left transition-colors",
            role === "estudante"
              ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10"
              : "border-border hover:border-blue-300",
          )}
        >
          <p className="font-medium">Estudante</p>
          <p className="text-sm text-muted-foreground">Quero aprender</p>
        </button>

        <button
          type="button"
          onClick={() => setRole("professor")}
          className={cn(
            "rounded-lg border p-3 text-left transition-colors",
            role === "professor"
              ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10"
              : "border-border hover:border-blue-300",
          )}
        >
          <p className="font-medium">Professor</p>
          <p className="text-sm text-muted-foreground">Quero ensinar</p>
        </button>
      </div>

      <div className="space-y-2">
        <Label htmlFor="signup-email">Email</Label>
        <Input
          id="signup-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="teuemail@exemplo.com"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signup-password">Password</Label>
        <Input
          id="signup-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Minimo 6 caracteres"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signup-confirmar-password">Confirmar password</Label>
        <Input
          id="signup-confirmar-password"
          type="password"
          value={confirmarPassword}
          onChange={(event) => setConfirmarPassword(event.target.value)}
          placeholder="Repete a password"
          required
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {successMessage ? (
        <p className="text-sm text-emerald-600 dark:text-emerald-400">{successMessage}</p>
      ) : null}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            A criar conta...
          </>
        ) : (
          "Criar conta"
        )}
      </Button>
    </form>
  );
}
