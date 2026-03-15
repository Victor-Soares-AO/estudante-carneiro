import { Estrelas } from "@/components/avaliacoes/estrelas";
import { ListaAvaliacoes, type AvaliacaoListaItem } from "@/components/avaliacoes/lista-avaliacoes";

interface PerfilAvaliacoesProps {
  avaliacoes: AvaliacaoListaItem[];
  avaliacaoMedia: number;
  totalAvaliacoes: number;
}

export function PerfilAvaliacoes({
  avaliacoes,
  avaliacaoMedia,
  totalAvaliacoes,
}: PerfilAvaliacoesProps) {
  return (
    <div>
      <h2 className="text-lg font-semibold">Avaliações</h2>

      <div className="mt-4 flex items-center gap-4 rounded-lg border bg-muted/30 p-5">
        <span className="text-4xl font-bold tracking-tight">
          {avaliacaoMedia.toFixed(1)}
        </span>
        <div className="space-y-1">
          <Estrelas value={Math.round(avaliacaoMedia)} readOnly />
          <p className="text-sm text-muted-foreground">
            {totalAvaliacoes} avaliações
          </p>
        </div>
      </div>

      <div className="mt-4">
        <ListaAvaliacoes avaliacoes={avaliacoes} />
      </div>
    </div>
  );
}
