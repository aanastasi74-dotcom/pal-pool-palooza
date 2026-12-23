import { useState } from "react";
import { AlertTriangle, ArrowRight, RefreshCw, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { useCompeticaoStatus } from "@/lib/queries/admin-cancelamento";
import { useMudarStatusCompeticao } from "@/lib/queries/admin-ciclo-vida";
import { type TransicaoCiclo, rotuloStatus, transicoesDisponiveis } from "@/lib/queries/ciclo-vida-rules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const statusStyle: Record<string, string> = {
  cancelada: "bg-destructive/15 text-destructive",
  pesquisa: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  inscricoes: "bg-success/15 text-success",
  ativa: "bg-success/15 text-success",
};

export function CicloVidaSection({ slug }: { slug: string }) {
  const { data: comp, isLoading } = useCompeticaoStatus(slug);
  const [alvo, setAlvo] = useState<TransicaoCiclo | null>(null);

  if (isLoading || !comp) return null;
  const transicoes = transicoesDisponiveis(comp.status);

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="flex flex-wrap items-center gap-2">
        <RefreshCw className="h-4 w-4 shrink-0 text-primary" />
        <h2 className="font-display text-lg font-bold">Ciclo de vida</h2>
        <span
          className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-bold ${
            statusStyle[comp.status] ?? "bg-muted text-muted-foreground"
          }`}
        >
          {rotuloStatus(comp.status)}
        </span>
      </div>

      {transicoes.length === 0 ? (
        <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
          {comp.status === "cancelada"
            ? "Competição cancelada: não há mudança de status disponível."
            : "Não há mudança de status disponível a partir daqui."}
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {transicoes.map((t) => (
            <Button key={t.para} variant={t.volta ? "outline" : "default"} onClick={() => setAlvo(t)}>
              {t.volta ? <Undo2 className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              {t.rotulo}
            </Button>
          ))}
        </div>
      )}

      {alvo && (
        <ConfirmarTransicao key={alvo.para} slug={slug} de={comp.status} transicao={alvo} onClose={() => setAlvo(null)} />
      )}
    </section>
  );
}

function ConfirmarTransicao({
  slug,
  de,
  transicao,
  onClose,
}: {
  slug: string;
  de: string;
  transicao: TransicaoCiclo;
  onClose: () => void;
}) {
  const mudar = useMudarStatusCompeticao(slug);
  const [digitado, setDigitado] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const liberado = !transicao.volta || digitado.trim() === slug;

  const confirmar = async () => {
    setErro(null);
    try {
      await mudar.mutateAsync(transicao.para);
      toast.success(`Status alterado para ${rotuloStatus(transicao.para)}.`);
      onClose();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível mudar o status");
    }
  };

  return (
    <Dialog open onOpenChange={(v) => !v && !mudar.isPending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{transicao.rotulo}?</DialogTitle>
          <DialogDescription>
            {rotuloStatus(de)} → {rotuloStatus(transicao.para)}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p>{transicao.consequencia}</p>
          {transicao.semVolta && (
            <p className="flex items-start gap-2 rounded-xl bg-amber-500/15 p-3 text-xs text-amber-700 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>Depois dessa mudança não dá para voltar ao status anterior.</span>
            </p>
          )}
          {transicao.volta && (
            <div className="space-y-2 rounded-xl bg-destructive/10 p-3">
              <p className="flex items-start gap-2 text-xs text-destructive">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Você está voltando a competição para uma etapa anterior. Para confirmar, digite o identificador{" "}
                  <span className="font-mono font-bold break-all">{slug}</span>.
                </span>
              </p>
              <Input
                value={digitado}
                onChange={(e) => setDigitado(e.target.value)}
                aria-label="Identificador da competição"
                autoComplete="off"
                placeholder={slug}
              />
            </div>
          )}
          {erro && (
            <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-xs text-destructive">
              {erro}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={mudar.isPending}>
            Cancelar
          </Button>
          <Button
            variant={transicao.volta ? "destructive" : "default"}
            onClick={confirmar}
            disabled={!liberado || mudar.isPending}
          >
            {mudar.isPending ? "Alterando..." : "Confirmar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
