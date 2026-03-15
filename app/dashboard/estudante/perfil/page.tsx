import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarUpload } from "@/components/dashboard/estudante/avatar-upload";
import { AlterarNomeForm } from "@/components/dashboard/estudante/alterar-nome-form";
import { AlterarPasswordForm } from "@/components/dashboard/estudante/alterar-password-form";
import { createClient } from "@/lib/supabase/server";

export default async function PerfilEstudantePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?tab=login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("nome, role, avatar_url, nome_alterado_em")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "estudante") {
    redirect("/dashboard");
  }

  const nomeAtual = profile.nome?.trim() || "Estudante";

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">O meu perfil</h1>
      <p className="text-sm text-muted-foreground">Gere os teus dados pessoais e de acesso.</p>

      <Card>
        <CardHeader>
          <CardTitle>Avatar</CardTitle>
        </CardHeader>
        <CardContent>
          <AvatarUpload userId={user.id} nome={nomeAtual} avatarUrl={profile.avatar_url} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Alterar nome</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-sm text-muted-foreground">Nome actual: {nomeAtual}</p>
          <AlterarNomeForm
            userId={user.id}
            nomeAtual={nomeAtual}
            nomeAlteradoEm={profile.nome_alterado_em}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Alterar password</CardTitle>
        </CardHeader>
        <CardContent>
          <AlterarPasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
