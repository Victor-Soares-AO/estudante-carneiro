import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { NotificacoesDropdown } from "@/components/notificacoes/notificacoes-dropdown";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const profile =
    user
      ? (
          await supabase
            .from("profiles")
            .select("nome, avatar_url, role")
            .eq("id", user.id)
            .single()
        ).data
      : null;

  const displayName = profile?.nome ?? user?.email?.split("@")[0] ?? "Utilizador";
  const avatarUrl = profile?.avatar_url ?? undefined;

  async function signOut() {
    "use server";
    const authClient = await createClient();
    await authClient.auth.signOut();
    redirect("/");
  }

  return (
    <header className="fixed top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
            <GraduationCap className="size-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Estudante <span className="text-primary">Carneiro</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              {profile?.role ? <NotificacoesDropdown userId={user.id} role={profile.role} /> : null}
              <details className="group relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md border px-2 py-1.5">
                  <Avatar size="sm">
                    <AvatarImage src={avatarUrl} alt={displayName} />
                    <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
                  </Avatar>
                  <span className="max-w-28 truncate text-sm font-medium">{displayName}</span>
                </summary>

                <div className="absolute right-0 top-12 min-w-44 rounded-md border bg-popover p-1 shadow-lg">
                  <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </Button>

                  <form action={signOut}>
                    <Button
                      type="submit"
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-destructive hover:text-destructive"
                    >
                      Sair
                    </Button>
                  </form>
                </div>
              </details>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href="/auth?tab=login">Entrar</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth?tab=signup">Registar</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
