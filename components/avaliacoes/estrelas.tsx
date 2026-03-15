"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface EstrelasProps {
  value: number;
  max?: number;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  onChange?: (value: number) => void;
}

const labels: Record<number, string> = {
  1: "Mau",
  2: "Razoável",
  3: "Bom",
  4: "Muito bom",
  5: "Excelente",
};

export function getNotaLabel(nota: number) {
  return labels[Math.max(1, Math.min(5, nota))] ?? "";
}

export function Estrelas({ value, max = 5, readOnly = true, size = "md", onChange }: EstrelasProps) {
  const sizeClass = size === "sm" ? "size-3.5" : size === "lg" ? "size-6" : "size-5";

  return (
    <div className="inline-flex items-center gap-1">
      {Array.from({ length: max }).map((_, index) => {
        const starValue = index + 1;
        const active = starValue <= value;

        if (readOnly) {
          return (
            <Star
              key={starValue}
              className={cn(sizeClass, active ? "fill-amber-400 text-amber-400" : "text-muted-foreground")}
            />
          );
        }

        return (
          <button
            key={starValue}
            type="button"
            aria-label={`Selecionar ${starValue} estrela${starValue > 1 ? "s" : ""}`}
            title={getNotaLabel(starValue)}
            onClick={() => onChange?.(starValue)}
            className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Star className={cn(sizeClass, active ? "fill-amber-400 text-amber-400" : "text-muted-foreground")} />
          </button>
        );
      })}
    </div>
  );
}
