import Link from "next/link";
import type { Metadata } from "next";
import { AuthTabs } from "@/components/auth/auth-tabs";

type AuthTab = "login" | "signup";

interface AuthPageProps {
  searchParams: Promise<{ tab?: string; redirect?: string }>;
}

export const metadata: Metadata = {
  title: "Entrar — Estudante Carneiro",
  description: "Entra ou cria conta para marcar aulas no Estudante Carneiro.",
  openGraph: {
    title: "Entrar — Estudante Carneiro",
    description: "Entra ou cria conta para marcar aulas no Estudante Carneiro.",
    images: ["/og-image.png"],
  },
};

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  const tab: AuthTab = params.tab === "signup" ? "signup" : "login";
  const redirect = params.redirect && params.redirect.startsWith("/") ? params.redirect : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 pb-12 pt-28">
      <div className="w-full max-w-md space-y-4">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {"\u2190 Voltar \u00e0 home"}
        </Link>

        <AuthTabs initialTab={tab} redirectTo={redirect} />
      </div>
    </main>
  );
}
