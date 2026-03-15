"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoginForm } from "@/components/auth/login-form";
import { SignupForm } from "@/components/auth/signup-form";

type AuthTab = "login" | "signup";

interface AuthTabsProps {
  initialTab: AuthTab;
  redirectTo?: string;
}

export function AuthTabs({ initialTab, redirectTo }: AuthTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [tab, setTab] = useState<AuthTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  function handleTabChange(value: string) {
    const nextTab: AuthTab = value === "signup" ? "signup" : "login";
    setTab(nextTab);

    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", nextTab);
    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <Card className="w-full max-w-md border bg-background/95 shadow-xl backdrop-blur-sm">
      <CardHeader className="pb-0">
        <CardTitle className="text-center text-xl">Acede a tua conta</CardTitle>
      </CardHeader>

      <CardContent className="pt-4">
        <Tabs value={tab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Entrar</TabsTrigger>
            <TabsTrigger value="signup">Criar conta</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-4">
            <LoginForm redirectTo={redirectTo} />
          </TabsContent>

          <TabsContent value="signup" className="mt-4">
            <SignupForm redirectTo={redirectTo} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
