import { useState } from "react";
import { FileText, Lock, Pencil, Snowflake } from "lucide-react";
import { toast } from "sonner";
import {
  useCongelarRegulamento,
  useRegistrarErrata,
  useRegulamento,
  useSalvarRegulamento,
} from "@/lib/queries/admin-ciclo-vida";
import { ERRATA_MINIMO, errataValida } from "@/lib/queries/ciclo-vida-rules";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { MarkdownView } from "@/components/markdown-view";

const dataHora = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });

const msg = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

export function RegulamentoSection({ slug }: { slug: string }) {
  const { data, isLoading, error } = useRegulamento(slug);

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="flex flex-wrap items-center gap-2">
        <FileText className="h-4 w-4 shrink-0 text-primary" />
        <h2 className="font-display text-lg font-bold">Regulamento</h2>
        {data?.regulamento_congelado_em && (
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
            <Lock className="h-3 w-3" /> Congelado em {dataHora(data.regulamento_congelado_em)}
          </span>
        )}
      </div>

      {isLoading ? (
        <Skeleton className="h-32" />
      ) : error || !data ? (
        <p className="text-sm text-destructive">Não foi possível carregar o regulamento.</p>
      ) : data.regulamento_congelado_em ? (
        <Congelado slug={slug} texto={data.regulamento_md ?? ""} />
      ) : (
        <Editavel slug={slug} texto={data.regulamento_md ?? ""} />
      )}
    </section>
  );
}

function Editavel({ slug, texto }: { slug: string; texto: string }) {
  const salvar = useSalvarRegulamento(slug);
  const congelar = useCongelarRegulamento(slug);
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState(texto);
  const [erro, setErro] = useState<string | null>(null);
  const [passo, setPasso] = useState<0 | 1 | 2>(0);
  const vazio = texto.trim() === "";

  const abrirEdicao = () => {
    setRascunho(texto);
    setErro(null);
    setEditando(true);
  };

  const aoSalvar = async () => {
    setErro(null);
    try {
      await salvar.mutateAsync(rascunho);
      toast.success("Regulamento salvo.");
      setEditando(false);
    } catch (e) {
      setErro(msg(e, "Não foi possível salvar o regulamento"));
    }
  };

  const aoCongelar = async () => {
    setErro(null);
    try {
      await congelar.mutateAsync();
      toast.success("Regulamento congelado.");
    } catch (e) {
      const m = msg(e, "Não foi possível congelar o regulamento");
      setErro(m);
      toast.error(m);
    }
  };

  return (
    <div className="space-y-3">
      {editando ? (
        <div className="space-y-2">
          <Textarea
            value={rascunho}
            onChange={(e) => setRascunho(e.target.value)}
            rows={16}
            aria-label="Texto do regulamento (markdown)"
            className="font-mono text-xs"
          />
          <p className="text-xs text-muted-foreground">{rascunho.length} caracteres · markdown</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={aoSalvar} disabled={salvar.isPending}>
              {salvar.isPending ? "Salvando..." : "Salvar"}
            </Button>
            <Button variant="ghost" onClick={() => setEditando(false)} disabled={salvar.isPending}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : vazio ? (
        <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
          Essa competição ainda não tem regulamento.{" "}
          <button type="button" onClick={abrirEdicao} className="font-semibold text-primary underline">
            Escrever regulamento
          </button>
        </p>
      ) : (
        <div className="max-h-[28rem] overflow-auto rounded-xl border border-border p-3">
          <MarkdownView className="break-words">{texto}</MarkdownView>
        </div>
      )}

      {erro && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-xs text-destructive">
          {erro}
        </p>
      )}

      {!editando && (
        <div className="flex flex-wrap items-center gap-2">
          {!vazio && (
            <Button variant="outline" onClick={abrirEdicao}>
              <Pencil className="h-4 w-4" /> Editar
            </Button>
          )}
          <Button onClick={() => setPasso(1)} disabled={vazio || congelar.isPending}>
            <Snowflake className="h-4 w-4" /> {congelar.isPending ? "Congelando..." : "Congelar regulamento"}
          </Button>
          <span className="text-xs text-muted-foreground">Edição livre enquanto não for congelado.</span>
        </div>
      )}

      <ConfirmDialog
        open={passo === 1}
        onOpenChange={(v) => !v && setPasso((p) => (p === 1 ? 0 : p))}
        title="Congelar o regulamento?"
        description="Após congelar, o texto original fica imutável; mudanças só por errata."
        confirmLabel="Continuar"
        destructive={false}
        onConfirm={() => setPasso(2)}
      />
      <ConfirmDialog
        open={passo === 2}
        onOpenChange={(v) => !v && setPasso(0)}
        title="Confirmar congelamento"
        description={`Última confirmação: o regulamento (${texto.length} caracteres) será congelado agora e não pode ser descongelado.`}
        confirmLabel="Congelar definitivamente"
        onConfirm={() => {
          setPasso(0);
          void aoCongelar();
        }}
      />
    </div>
  );
}

function Congelado({ slug, texto }: { slug: string; texto: string }) {
  const registrar = useRegistrarErrata(slug);
  const [errata, setErrata] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const valida = errataValida(errata);

  const enviar = async () => {
    setErro(null);
    try {
      await registrar.mutateAsync(errata.trim());
      toast.success("Errata registrada.");
      setErrata("");
    } catch (e) {
      setErro(msg(e, "Não foi possível registrar a errata"));
    }
  };

  return (
    <div className="space-y-3">
      <div className="max-h-[28rem] overflow-auto rounded-xl border border-border p-3">
        <MarkdownView className="break-words">{texto}</MarkdownView>
      </div>

      <div className="space-y-2 rounded-xl border border-border p-3">
        <label htmlFor="regulamento-errata" className="block text-sm font-semibold">
          Registrar errata
        </label>
        <p className="text-xs text-muted-foreground">
          O texto original não muda: a errata é acrescentada ao final do regulamento, com a data de hoje.
        </p>
        <Textarea
          id="regulamento-errata"
          value={errata}
          onChange={(e) => setErrata(e.target.value)}
          rows={4}
          placeholder="Descreva a correção ou o esclarecimento"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setConfirmar(true)} disabled={!valida || registrar.isPending}>
            {registrar.isPending ? "Registrando..." : "Registrar errata"}
          </Button>
          <span className="text-xs text-muted-foreground">
            {errata.trim().length}/{ERRATA_MINIMO} caracteres no mínimo
          </span>
        </div>
        {erro && (
          <p role="alert" className="text-xs text-destructive">
            {erro}
          </p>
        )}
      </div>

      <ConfirmDialog
        open={confirmar}
        onOpenChange={setConfirmar}
        title="Registrar errata?"
        description="A errata passa a fazer parte do regulamento e não pode ser editada nem removida depois."
        confirmLabel="Registrar"
        destructive={false}
        onConfirm={() => {
          setConfirmar(false);
          void enviar();
        }}
      />
    </div>
  );
}
