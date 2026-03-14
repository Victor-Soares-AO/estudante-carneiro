import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { GraduationCap } from "lucide-react";

export function Navbar() {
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

        <nav className="hidden items-center gap-1 md:flex">
          <Button variant="ghost" size="sm" render={<Link href="#" />}>
            Explorar
          </Button>
          <Button variant="ghost" size="sm" render={<Link href="#" />}>
            Como funciona
          </Button>
          <Button variant="ghost" size="sm" render={<Link href="#" />}>
            Sou explicador
          </Button>
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" render={<Link href="#" />}>
            Entrar
          </Button>
          <Button size="sm" render={<Link href="#" />}>
            Registar
          </Button>
        </div>
      </div>
    </header>
  );
}
