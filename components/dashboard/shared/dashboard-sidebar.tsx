"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface DashboardSidebarItem {
  href: string;
  label: string;
  icon: LucideIcon;
  disabled?: boolean;
  badge?: number;
}

interface DashboardSidebarProps {
  title: string;
  items: DashboardSidebarItem[];
  desktopFromMd?: boolean;
}

function SidebarLinks({
  items,
  onItemClick,
}: {
  items: DashboardSidebarItem[];
  onItemClick?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1.5">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

        if (item.disabled) {
          return (
            <div
              key={item.href}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground/70"
            >
              <Icon className="size-4" />
              <span>{item.label}</span>
              <span className="ml-auto text-xs">Em breve</span>
            </div>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
              isActive
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            <span>{item.label}</span>
            {typeof item.badge === "number" && item.badge > 0 ? (
              <Badge className="ml-auto bg-red-500/10 text-red-700 dark:text-red-300">
                {item.badge}
              </Badge>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardSidebar({ title, items, desktopFromMd = false }: DashboardSidebarProps) {
  const [open, setOpen] = useState(false);
  const desktopClass = desktopFromMd ? "md:block" : "lg:block";
  const mobileHiddenClass = desktopFromMd ? "md:hidden" : "lg:hidden";

  return (
    <>
      <aside
        className={cn(
          "sticky top-0 hidden h-[calc(100vh-4rem)] w-60 shrink-0 border-r bg-background px-4 py-6",
          desktopClass,
        )}
      >
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </p>
        <SidebarLinks items={items} />
      </aside>

      <div className={cn("mb-4 flex items-center justify-between", mobileHiddenClass)}>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Menu className="size-4" />
          Menu
        </Button>
      </div>

      {open ? (
        <div className={cn("fixed inset-0 z-40", mobileHiddenClass)}>
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-16 h-[calc(100vh-4rem)] w-60 border-r bg-background px-4 py-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <p className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {title}
              </p>
              <Button variant="ghost" size="icon-sm" onClick={() => setOpen(false)}>
                <X className="size-4" />
              </Button>
            </div>
            <SidebarLinks items={items} onItemClick={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
