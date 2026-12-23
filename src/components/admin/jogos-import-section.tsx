import { useMemo, useRef, useState } from "react";
import { AlertTriangle, CalendarDays, CheckCircle2, Download, Lock, Pencil, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useCompeticaoStatus } from "@/lib/queries/admin-cancelamento";
import {
  type JogoCarregado,
  type ResultadoImportacao,
  useEditarJogo,
  useFasesCompeticao,
  useImportarJogos,
  useJogosCompeticao,
} from "@/lib/queries/admin-jogos-import";
import {
  AJUDA_PESO,
  COLUNAS_JOGOS,
  COLUNAS_MODELO,
  COLUNAS_OBRIGATORIAS,
  type ColunaJogo,
  STATUS_IMPORTAVEIS,
  brasiliaLocalParaIso,
  contarPrevia,
  formatarDataJogo,
  gerarCsvModelo,
  isoParaBrasiliaLocal,
  jogosValidos,
  lerMatrizJogos,
  rotuloPesoPrevia,
  validarJogos,
} from "@/lib/queries/jogos-import-rules";
import { rotuloFase } from "@/lib/queries/wizard-competicao-rules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { DataTablePagination } from "@/components/data-table-pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const POR_PAGINA = 20;

async function lerArquivo(arquivo: File): Promise<unknown[][]> {
  const nome = arquivo.name.toLowerCase();
  if (nome.endsWith(".xlsx") || nome.endsWith(".xls")) {
    const XLSX = await import("xlsx");
    const wb = XLSX.read(await arquivo.arrayBuffer(), { type: "array" });
    const aba = wb.SheetNames[0];
    const ws = aba ? wb.Sheets[aba] : undefined;
    if (!ws) return [];
    // raw: datas chegam como número serial e são convertidas pelo parser
    return XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, raw: true, defval: "" });
  }
  const Papa = (await import("papaparse")).default;
  const r = Papa.parse<string[]>(await arquivo.text(), { skipEmptyLines: false });
  return r.data;
}

export function JogosImportSection({ slug }: { slug: string }) {
  const { data: comp, isLoading } = useCompeticaoStatus(slug);
  const fasesQ = useFasesCompeticao(slug);
  const jogosQ = useJogosCompeticao(slug, comp?.id);

  if (isLoading || !comp) return null;
  const fases = fasesQ.data ?? [];
  const jogos = jogosQ.data ?? [];
  const aberta = STATUS_IMPORTAVEIS.includes(comp.status);

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-center gap-2">
        <CalendarDays className="h-4 w-4 shrink-0 text-primary" />
        <h2 className="font-display text-lg font-bold">Jogos</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          {jogos.length} carregado{jogos.length === 1 ? "" : "s"}
        </span>
      </div>

      {aberta ? (
        fasesQ.isLoading ? (
          <Skeleton className="h-24" />
        ) : fasesQ.error ? (
          <p className="text-sm text-destructive">Não foi possível ler as fases dessa competição.</p>
        ) : (
          <CargaJogos slug={slug} fases={fases} jogos={jogos} />
        )
      ) : (
        <p className="flex items-start gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            A carga de jogos fecha quando a competição começa. Os jogos abaixo estão em modo leitura.
          </span>
        </p>
      )}

      {jogosQ.isLoading ? (
        <Skeleton className="h-32" />
      ) : jogosQ.error ? (
        <p className="text-sm text-destructive">Não foi possível carregar os jogos.</p>
      ) : (
        <ListaJogos jogos={jogos} fases={fases} editavel={aberta} />
      )}
    </section>
  );
}

function CargaJogos({ slug, fases, jogos }: { slug: string; fases: string[]; jogos: JogoCarregado[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const importar = useImportarJogos(slug);
  const [arquivo, setArquivo] = useState<string | null>(null);
  const [linhas, setLinhas] = useState<Parameters<typeof validarJogos>[0] | null>(null);
  const [erroArquivo, setErroArquivo] = useState<string | null>(null);
  const [substituir, setSubstituir] = useState(false);
  const [resultado, setResultado] = useState<ResultadoImportacao | null>(null);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);

  const agendados = jogos.filter((j) => j.status === "agendado").length;
  // números que continuam na competição depois do envio
  const ocupados = useMemo(
    () =>
      jogos
        .filter((j) => !(substituir && j.status === "agendado"))
        .flatMap((j) => (j.numero_jogo == null ? [] : [j.numero_jogo])),
    [jogos, substituir],
  );
  const previa = useMemo(() => (linhas ? validarJogos(linhas, fases, ocupados) : []), [linhas, fases, ocupados]);
  const cont = contarPrevia(previa);

  const baixarModelo = () => {
    const blob = new Blob(["\ufeff", gerarCsvModelo(fases)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `modelo-jogos-${slug}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const limpar = () => {
    setArquivo(null);
    setLinhas(null);
    setErroArquivo(null);
    setErroEnvio(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const aoEscolher = async (f: File | undefined) => {
    if (!f) return;
    setResultado(null);
    setErroEnvio(null);
    setErroArquivo(null);
    setLinhas(null);
    setArquivo(f.name);
    try {
      const r = lerMatrizJogos(await lerArquivo(f));
      if (r.ok) setLinhas(r.linhas);
      else setErroArquivo(r.erro);
    } catch {
      setErroArquivo("Não foi possível ler o arquivo. Use CSV ou XLSX no formato da planilha modelo.");
    }
  };

  const enviar = async () => {
    setErroEnvio(null);
    try {
      const r = await importar.mutateAsync({ jogos: jogosValidos(previa), substituir });
      setResultado(r);
      limpar();
      setSubstituir(false);
      if (r.erros.length) toast.warning(`${r.inseridos} jogos carregados, ${r.erros.length} recusados.`);
      else toast.success(`${r.inseridos} jogo${r.inseridos === 1 ? "" : "s"} carregado${r.inseridos === 1 ? "" : "s"}.`);
    } catch (e) {
      const m = e instanceof Error ? e.message : "Não foi possível carregar os jogos";
      setErroEnvio(m);
      toast.error(m);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Envie uma planilha CSV ou XLSX com o cabeçalho na primeira linha:{" "}
        <span className="font-mono break-words">{COLUNAS_MODELO.join(", ")}</span>. As 5 primeiras colunas são
        obrigatórias. Datas em <span className="font-mono">dd/mm/aaaa hh:mm</span> (horário de Brasília) ou ISO. Fases
        aceitas: <span className="font-mono break-words">{fases.join(", ") || "—"}</span>. {AJUDA_PESO}
      </p>

      <div className="flex flex-wrap gap-2">
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="sr-only"
          aria-label="Arquivo de jogos"
          onChange={(e) => void aoEscolher(e.target.files?.[0])}
        />
        <Button onClick={() => inputRef.current?.click()} disabled={importar.isPending}>
          <Upload className="h-4 w-4" /> Escolher planilha
        </Button>
        <Button variant="outline" onClick={baixarModelo}>
          <Download className="h-4 w-4" /> Baixar planilha modelo
        </Button>
      </div>

      {arquivo && (
        <div className="flex items-center gap-2 text-xs">
          <span className="min-w-0 truncate font-semibold">{arquivo}</span>
          <button type="button" onClick={limpar} className="shrink-0 text-muted-foreground hover:text-foreground" aria-label="Descartar arquivo">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {erroArquivo && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-xs text-destructive">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{erroArquivo}</span>
        </p>
      )}

      {linhas && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-muted px-2 py-0.5">{cont.total} linhas</span>
            <span className="rounded-full bg-success/15 px-2 py-0.5 text-success">{cont.ok} ok</span>
            <span
              className={`rounded-full px-2 py-0.5 ${cont.erro ? "bg-destructive/15 text-destructive" : "bg-muted text-muted-foreground"}`}
            >
              {cont.erro} com erro
            </span>
          </div>

          <div className="max-h-96 overflow-auto rounded-xl border border-border">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="sticky top-0 bg-muted text-[10px] uppercase text-muted-foreground">
                <tr>
                  <th className="px-2 py-1.5">Linha</th>
                  {COLUNAS_JOGOS.map((c) => (
                    <th key={c} className="px-2 py-1.5 font-mono normal-case">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previa.map((l) => (
                  <LinhaPreviaRow key={l.linha} linha={l.linha} valores={l.valores} erros={l.erros} />
                ))}
              </tbody>
            </table>
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-border p-3">
            <Switch checked={substituir} onCheckedChange={setSubstituir} aria-label="Substituir jogos agendados existentes" />
            <span className="min-w-0 text-xs">
              <span className="block font-semibold">Substituir jogos agendados existentes</span>
              <span className={substituir && agendados > 0 ? "text-destructive" : "text-muted-foreground"}>
                {agendados === 0
                  ? "Não há jogos agendados nessa competição hoje — nada será removido."
                  : substituir
                    ? `${agendados} jogo${agendados === 1 ? "" : "s"} agendado${agendados === 1 ? "" : "s"} ser${agendados === 1 ? "á removido" : "ão removidos"} antes da carga, junto com os palpites feitos neles.`
                    : `Desligado: os ${agendados} jogos agendados atuais ficam, e os novos entram ao lado deles.`}
              </span>
            </span>
          </label>

          {erroEnvio && (
            <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-xs text-destructive">
              {erroEnvio}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={enviar} disabled={cont.ok === 0 || importar.isPending}>
              {importar.isPending ? "Enviando..." : `Carregar ${cont.ok} jogo${cont.ok === 1 ? "" : "s"}`}
            </Button>
            {cont.erro > 0 && (
              <span className="text-xs text-muted-foreground">
                {cont.erro} linha{cont.erro === 1 ? "" : "s"} com erro fica{cont.erro === 1 ? "" : "m"} de fora.
              </span>
            )}
          </div>
        </div>
      )}

      {resultado && (
        <div className="space-y-2 rounded-xl border border-border p-3 text-xs" role="status">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
            <span>
              {resultado.inseridos} inserido{resultado.inseridos === 1 ? "" : "s"} · {resultado.removidos} removido
              {resultado.removidos === 1 ? "" : "s"}
            </span>
          </p>
          <p className="text-muted-foreground">
            {resultado.pesosCalculados === 0
              ? "Nenhum peso calculado automaticamente."
              : `${resultado.pesosCalculados} peso${resultado.pesosCalculados === 1 ? "" : "s"} calculado${resultado.pesosCalculados === 1 ? "" : "s"} automaticamente pelo modelo da competição.`}
          </p>
          {resultado.erros.length > 0 && (
            <div className="space-y-1">
              <p className="font-semibold text-destructive">
                {resultado.erros.length} jogo{resultado.erros.length === 1 ? "" : "s"} recusado
                {resultado.erros.length === 1 ? "" : "s"} pelo servidor:
              </p>
              <ul className="space-y-0.5 text-destructive">
                {resultado.erros.map((e, i) => (
                  <li key={`${e.numero_jogo}-${i}`} className="break-words">
                    Jogo {e.numero_jogo ?? "?"}: {e.erro}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LinhaPreviaRow({ linha, valores, erros }: { linha: number; valores: Record<ColunaJogo, string>; erros: string[] }) {
  const comErro = erros.length > 0;
  return (
    <>
      <tr className={`border-t border-border ${comErro ? "bg-destructive/10" : ""}`}>
        <td className="px-2 py-1.5 font-semibold">
          <span className="inline-flex items-center gap-1">
            {comErro ? (
              <AlertTriangle className="h-3 w-3 text-destructive" />
            ) : (
              <CheckCircle2 className="h-3 w-3 text-success" />
            )}
            {linha}
          </span>
        </td>
        {COLUNAS_JOGOS.map((c) => (
          <td key={c} className="px-2 py-1.5 whitespace-nowrap">
            {c === "peso" && !valores[c] ? (
              <span className="text-muted-foreground italic">{rotuloPesoPrevia(valores[c])}</span>
            ) : (
              valores[c] || (COLUNAS_OBRIGATORIAS.includes(c) ? <span className="text-destructive">vazio</span> : "")
            )}
          </td>
        ))}
      </tr>
      {comErro && (
        <tr className="bg-destructive/10">
          <td colSpan={COLUNAS_JOGOS.length + 1} className="px-2 pb-2 text-destructive">
            {erros.join(" · ")}
          </td>
        </tr>
      )}
    </>
  );
}

function ListaJogos({ jogos, fases, editavel }: { jogos: JogoCarregado[]; fases: string[]; editavel: boolean }) {
  const [filtro, setFiltro] = useState("todas");
  const [pagina, setPagina] = useState(1);
  const [alvo, setAlvo] = useState<JogoCarregado | null>(null);

  const fasesPresentes = useMemo(() => {
    const presentes = Array.from(new Set(jogos.map((j) => j.fase)));
    const ordem = (f: string) => (fases.indexOf(f) < 0 ? fases.length : fases.indexOf(f));
    return presentes.sort((a, b) => ordem(a) - ordem(b));
  }, [jogos, fases]);

  if (jogos.length === 0) {
    return <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">Nenhum jogo carregado ainda.</p>;
  }

  const filtroAtivo = filtro !== "todas" && fasesPresentes.includes(filtro) ? filtro : "todas";
  const ordemFase = (f: string) => fasesPresentes.indexOf(f);
  const filtrados = jogos
    .filter((j) => filtroAtivo === "todas" || j.fase === filtroAtivo)
    .slice()
    .sort((a, b) => ordemFase(a.fase) - ordemFase(b.fase) || (a.numero_jogo ?? 0) - (b.numero_jogo ?? 0));
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const pag = Math.min(pagina, totalPaginas);
  const visiveis = filtrados.slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA);

  const chip = (valor: string, rotulo: string, n: number) => (
    <button
      key={valor}
      type="button"
      aria-pressed={filtroAtivo === valor}
      onClick={() => {
        setFiltro(valor);
        setPagina(1);
      }}
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        filtroAtivo === valor ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
      }`}
    >
      {rotulo} ({n})
    </button>
  );

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">Jogos carregados</h3>
      <div className="flex flex-wrap gap-1.5">
        {chip("todas", "Todas", jogos.length)}
        {fasesPresentes.map((f) => chip(f, rotuloFase(f), jogos.filter((j) => j.fase === f).length))}
      </div>

      <div className="space-y-3">
        {fasesPresentes
          .filter((f) => visiveis.some((j) => j.fase === f))
          .map((f) => (
            <div key={f}>
              <p className="mb-1 text-[10px] font-bold uppercase text-muted-foreground">{rotuloFase(f)}</p>
              <ul className="divide-y divide-border rounded-xl border border-border">
                {visiveis
                  .filter((j) => j.fase === f)
                  .map((j) => (
                    <li key={j.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-2.5">
                      <div className="min-w-0 text-xs">
                        <p className="font-semibold break-words">
                          <span className="mr-1.5 text-muted-foreground">#{j.numero_jogo ?? "—"}</span>
                          {j.casa} × {j.fora}
                        </p>
                        <p className="text-muted-foreground break-words">
                          {formatarDataJogo(j.data_jogo, j.hora_definida)}
                          {(j.estadio || j.cidade) && ` · ${[j.estadio, j.cidade].filter(Boolean).join(", ")}`}
                          {j.status !== "agendado" && ` · ${j.status}`}
                        </p>
                      </div>
                      {editavel && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="shrink-0"
                          onClick={() => setAlvo(j)}
                          aria-label={`Editar jogo ${j.numero_jogo ?? ""}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
      </div>

      <DataTablePagination
        total={filtrados.length}
        page={pag}
        totalPages={totalPaginas}
        pageSize={POR_PAGINA}
        onPageChange={setPagina}
      />

      {alvo && <EditarJogoDialog key={alvo.id} jogo={alvo} onClose={() => setAlvo(null)} />}
    </div>
  );
}

function EditarJogoDialog({ jogo, onClose }: { jogo: JogoCarregado; onClose: () => void }) {
  const editar = useEditarJogo();
  const [data, setData] = useState(isoParaBrasiliaLocal(jogo.data_jogo));
  const [casa, setCasa] = useState(jogo.casa);
  const [fora, setFora] = useState(jogo.fora);
  const [estadio, setEstadio] = useState(jogo.estadio ?? "");
  const [cidade, setCidade] = useState(jogo.cidade ?? "");
  const [horaDefinida, setHoraDefinida] = useState(jogo.hora_definida);
  const [erro, setErro] = useState<string | null>(null);

  const salvar = async () => {
    const iso = brasiliaLocalParaIso(data);
    if (!iso) return setErro("Informe uma data e hora válidas.");
    if (!casa.trim() || !fora.trim()) return setErro("Casa e fora são obrigatórios (use TBD se indefinido).");
    setErro(null);
    try {
      await editar.mutateAsync({
        id: jogo.id,
        campos: {
          data_jogo: iso,
          casa: casa.trim(),
          fora: fora.trim(),
          estadio: estadio.trim() || null,
          cidade: cidade.trim() || null,
          hora_definida: horaDefinida,
        },
      });
      toast.success(`Jogo ${jogo.numero_jogo ?? ""} atualizado.`);
      onClose();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar o jogo");
    }
  };

  const campo = (id: string, rotulo: string, valor: string, set: (v: string) => void) => (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs font-semibold">
        {rotulo}
      </label>
      <Input id={id} value={valor} onChange={(e) => set(e.target.value)} autoComplete="off" />
    </div>
  );

  return (
    <Dialog open onOpenChange={(v) => !v && !editar.isPending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar jogo #{jogo.numero_jogo ?? "—"}</DialogTitle>
          <DialogDescription>{rotuloFase(jogo.fase)} · horário de Brasília</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="jogo-data" className="text-xs font-semibold">
              Data e hora
            </label>
            <Input id="jogo-data" type="datetime-local" value={data} onChange={(e) => setData(e.target.value)} />
          </div>
          <label className="flex items-center gap-3 text-xs font-semibold">
            <Switch checked={horaDefinida} onCheckedChange={setHoraDefinida} aria-label="Hora definida" />
            Hora definida
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {campo("jogo-casa", "Casa", casa, setCasa)}
            {campo("jogo-fora", "Fora", fora, setFora)}
            {campo("jogo-estadio", "Estádio", estadio, setEstadio)}
            {campo("jogo-cidade", "Cidade", cidade, setCidade)}
          </div>
          {erro && (
            <p role="alert" className="text-xs text-destructive">
              {erro}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={editar.isPending}>
            Cancelar
          </Button>
          <Button onClick={salvar} disabled={editar.isPending}>
            {editar.isPending ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
