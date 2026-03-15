export type EstadoAula = "pendente" | "aceite" | "rejeitado" | "cancelado" | "concluido";

export function getEstadoLabel(estado: EstadoAula) {
  if (estado === "pendente") return "Pendente";
  if (estado === "aceite") return "Aceite";
  if (estado === "rejeitado") return "Rejeitado";
  if (estado === "cancelado") return "Cancelado";
  return "Concluido";
}

export function getEstadoBadgeClass(estado: EstadoAula) {
  if (estado === "pendente") return "bg-amber-500/10 text-amber-700 dark:text-amber-300";
  if (estado === "aceite") return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (estado === "rejeitado") return "bg-red-500/10 text-red-700 dark:text-red-300";
  if (estado === "cancelado") return "bg-slate-500/10 text-slate-700 dark:text-slate-300";
  return "bg-blue-500/10 text-blue-700 dark:text-blue-300";
}

export function formatRelativeTime(dateIso: string) {
  const date = new Date(dateIso);
  const diffMs = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < minute) return "agora mesmo";
  if (diffMs < hour) {
    const minutes = Math.max(1, Math.floor(diffMs / minute));
    return `ha ${minutes} minuto${minutes > 1 ? "s" : ""}`;
  }
  if (diffMs < day) {
    const hours = Math.floor(diffMs / hour);
    return `ha ${hours} hora${hours > 1 ? "s" : ""}`;
  }

  const days = Math.floor(diffMs / day);
  return `ha ${days} dia${days > 1 ? "s" : ""}`;
}

export function formatDate(dateIso: string) {
  return new Date(dateIso).toLocaleDateString("pt-AO");
}

export function formatDateTime(dateIso: string) {
  return new Date(dateIso).toLocaleString("pt-AO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
