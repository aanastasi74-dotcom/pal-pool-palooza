import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CircleDollarSign, FileText, Info, Loader2, Plus, ShieldCheck, Trophy, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { MarkdownView } from "@/components/markdown-view";
import { derivarTop4Janelas, FRASE_PORTAO, gerarTemplateRegulamento, linhasCanonicas, montarSettingsPontuacao, montarTop4Windows, presetPontuacao, validarPontuacao, type PontuacaoWizard, type ScoreRulesWizard } from "@/lib/queries/wizard-pontuacao-rules";
import { slugCompeticaoJaExiste, useCriarCompeticaoWizard, useFormatosWizard, usePresetPontuacaoCopa, WizardCompeticaoError } from "@/lib/queries/wizard-competicao";
import {
  gerarSlug,
  montarPayloadWizard,
  validarEtapaWizard,
  wizardFormInicial,
  erroSlug,
  faseTravaPadrao,
  fasesMataMata,
  montarFasesCompeticao,
  resumoChaveamento,
  rotuloFase,
  AJUDA_INCENTIVO,
  type IncentivoTipoWizard,
  type WizardCompeticaoForm,
} from "@/lib/queries/wizard-competicao-rules";

const ETAPAS = ["Identidade", "Fases", "Financeiro", "Pontuação", "Papéis", "Regulamento", "Revisão"];
const ETAPA = { identidade: 0, fases: 1, financeiro: 2, pontuacao: 3, papeis: 4, regulamento: 5, revisao: 6 } as const;
const ERROS_RPC: Record<string, { mensagem: string; etapa: number }> = {
  slug_invalido: { mensagem: "Use apenas letras minúsculas, números e sublinhado (_) no identificador.", etapa: 0 },
  slug_ja_existe: { mensagem: "Já existe uma competição com esse identificador.", etapa: 0 },
  formato_indisponivel: { mensagem: "Esse formato não está disponível. Escolha outro formato.", etapa: 0 },
  nome_obrigatorio: { mensagem: "Preencha o nome e o nome curto da competição.", etapa: 0 },
  preco_invalido: { mensagem: "O preço da quota deve ser maior que zero.", etapa: ETAPA.financeiro },
  sem_permissao: { mensagem: "Sua conta não tem permissão para criar competições.", etapa: ETAPA.revisao },
};
const MENSAGEM_SLUG_DUPLICADO = "Já existe uma competição com esse identificador";


const ROTULOS_FORMATO: Record<string, string> = {
  copa_mundo: "Copa do Mundo (grupos + mata-mata)",
  liga: "Liga (pontos corridos)",
  liga_matamata: "Liga + mata-mata",
  matamata: "Mata-mata puro",
};

const brl = (valor: string) => {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "—";
};

const dataHora = (valor: string) => valor ? new Date(valor).toLocaleString("pt-BR") : "Não definido";
const data = (valor: string) => valor ? new Date(`${valor}T12:00:00`).toLocaleDateString("pt-BR") : "Não definida";

export function WizardNovaCompeticao() {
  const navigate = useNavigate();
  const [etapa, setEtapa] = useState(0);
  const [maiorEtapa, setMaiorEtapa] = useState(0);
  const [form, setForm] = useState<WizardCompeticaoForm>(wizardFormInicial);
  const [slugEditado, setSlugEditado] = useState(false);
  const [slugDuplicado, setSlugDuplicado] = useState("");
  const [verificandoSlug, setVerificandoSlug] = useState(false);
  const [erroEtapa, setErroEtapa] = useState("");
  const { data: formatos = [], isLoading: carregandoFormatos, error: erroFormatos, refetch: recarregarFormatos } = useFormatosWizard();
  const { data: presetCopa, isLoading: carregandoScore, error: erroScore, refetch: recarregarScore } = usePresetPontuacaoCopa();
  const [pontuacao, setPontuacao] = useState<PontuacaoWizard | null>(null);
  const [regulamento, setRegulamento] = useState<string | null>(null);
  useEffect(() => {
    if (presetCopa && !pontuacao) setPontuacao(presetPontuacao(presetCopa));
  }, [presetCopa, pontuacao]);
  const scoreRules = pontuacao ? (pontuacao.score as unknown as Record<string, unknown>) : undefined;
  const templateAtual = pontuacao ? gerarTemplateRegulamento({ nome: form.nome, pontuacao, precoQuota: form.precoQuota, limiteQuotas: form.limiteQuotas, fases: form.fases }) : "";
  const textoRegulamento = regulamento ?? templateAtual;

  const formatoSelecionado = formatos.find((formato) => formato.codigo === form.formato);
  const assinaturaFases = form.fases.join("|");
  useEffect(() => {
    if (!assinaturaFases) return;
    setPontuacao((atual) => {
      if (!atual) return atual;
      const trava = form.fases.includes(atual.top4Trava) && atual.top4Trava !== "terceiro_lugar" ? atual.top4Trava : faseTravaPadrao(form.fases);
      const janelas = derivarTop4Janelas(form.fases, trava, atual.top4Janelas);
      if (atual.top4Trava === trava && JSON.stringify(atual.top4Janelas) === JSON.stringify(janelas)) return atual;
      return { ...atual, top4Trava: trava, top4Janelas: janelas };
    });
  }, [assinaturaFases, presetCopa, pontuacao === null]);

  function atualizarPontuacao(mudanca: Partial<PontuacaoWizard>) {
    setPontuacao((atual) => (atual ? { ...atual, ...mudanca } : atual));
    setErroEtapa("");
  }

  function atualizarFormato(codigo: string) {
    const formato = formatos.find((item) => item.codigo === codigo);
    setForm((atual) => ({ ...atual, formato: codigo, fases: montarFasesCompeticao(formato) }));
    setErroEtapa("");
  }

  function atualizarCascata(primeiraFase: string, terceiroLugar: boolean) {
    setForm((atual) => ({
      ...atual,
      fases: montarFasesCompeticao(formatoSelecionado, primeiraFase, terceiroLugar),
    }));
    setErroEtapa("");
  }

  function atualizarTrava(top4Trava: string) {
    setPontuacao((atual) => atual ? { ...atual, top4Trava, top4Janelas: derivarTop4Janelas(form.fases, top4Trava, atual.top4Janelas) } : atual);
    setErroEtapa("");
  }
  const criar = useCriarCompeticaoWizard();

  function atualizar<K extends keyof WizardCompeticaoForm>(chave: K, valor: WizardCompeticaoForm[K]) {
    setForm((atual) => ({ ...atual, [chave]: valor }));
    if (chave === "slug") setSlugDuplicado("");
    setErroEtapa("");
  }

  function atualizarNome(nome: string) {
    setForm((atual) => ({ ...atual, nome, slug: slugEditado ? atual.slug : gerarSlug(nome) }));
    if (!slugEditado) setSlugDuplicado("");
    setErroEtapa("");
  }

  function validar(etapaAlvo = etapa) {
    const erro = validarEtapaWizard(etapaAlvo, form, formatos, scoreRules) ?? (etapaAlvo === ETAPA.pontuacao && pontuacao ? validarPontuacao(pontuacao) : null);
    setErroEtapa(erro ?? "");
    return !erro;
  }

  async function verificarSlug() {
    const slug = form.slug;
    if (erroSlug(slug)) return false;
    setVerificandoSlug(true);
    try {
      const existe = await slugCompeticaoJaExiste(slug);
      setSlugDuplicado(existe ? slug : "");
      if (existe) {
        setErroEtapa(MENSAGEM_SLUG_DUPLICADO);
      } else {
        setErroEtapa((atual) => atual === MENSAGEM_SLUG_DUPLICADO ? "" : atual);
      }
      return !existe;
    } catch {
      setErroEtapa("Não foi possível verificar o identificador. Tente novamente.");
      return false;
    } finally {
      setVerificandoSlug(false);
    }
  }

  async function avancar() {
    if (!validar()) return;
    if (etapa === 0 && !(await verificarSlug())) return;
    const proxima = Math.min(etapa + 1, ETAPAS.length - 1);
    setEtapa(proxima);
    setMaiorEtapa((atual) => Math.max(atual, proxima));
    setErroEtapa("");
  }

  function irPara(proxima: number) {
    if (proxima > maiorEtapa) return;
    setEtapa(proxima);
    setErroEtapa("");
  }

  async function criarCompeticao() {
    for (let indice = 0; indice <= ETAPA.regulamento; indice += 1) {
      if (indice === ETAPA.pontuacao || indice === ETAPA.regulamento) continue;
      const erro = validarEtapaWizard(indice, form, formatos, scoreRules);
      if (erro) {
        setEtapa(indice);
        setErroEtapa(erro);
        return;
      }
    }
    const erroPontuacao = pontuacao ? validarPontuacao(pontuacao) : null;
    if (!scoreRules || !pontuacao || erroPontuacao) {
      setEtapa(ETAPA.pontuacao);
      if (erroPontuacao) { setErroEtapa(erroPontuacao); return; }
      setErroEtapa("Carregue o preset de pontuação antes de criar a competição.");
      return;
    }
    try {
      const resultado = await criar.mutateAsync(montarPayloadWizard(form, scoreRules, { settingsPontuacao: montarSettingsPontuacao(pontuacao), regulamentoMd: textoRegulamento }));
      toast.success("Competição criada em rascunho");
      await navigate({ to: "/app/admin/competicao/$slug", params: { slug: resultado.slug } });
    } catch (erro) {
      const codigo = erro instanceof WizardCompeticaoError ? erro.codigo : "desconhecido";
      const mapeado = ERROS_RPC[codigo];
      const mensagem = mapeado?.mensagem ?? (erro instanceof Error ? erro.message : "Não foi possível criar a competição.");
      toast.error(mensagem);
      setErroEtapa(mensagem);
      if (mapeado) {
        setEtapa(mapeado.etapa);
        setMaiorEtapa((atual) => Math.max(atual, mapeado.etapa));
      }
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Nova competição</h1>
        <p className="mt-1 text-sm text-muted-foreground">Configure a identidade, as fases, o financeiro e os papéis em sete etapas.</p>
      </div>

      <nav aria-label="Etapas da nova competição" className="overflow-x-auto pb-2">
        <ol className="flex min-w-[650px] items-center">
          {ETAPAS.map((rotulo, indice) => (
            <li key={rotulo} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                onClick={() => irPara(indice)}
                disabled={indice > maiorEtapa}
                aria-current={etapa === indice ? "step" : undefined}
                className="group flex flex-col items-center gap-1.5 text-center disabled:cursor-not-allowed"
              >
                <span className={`grid h-8 w-8 place-items-center rounded-full border text-xs font-bold ${indice < etapa ? "border-primary bg-primary text-primary-foreground" : indice === etapa ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted text-muted-foreground"}`}>
                  {indice < etapa ? <Check className="h-4 w-4" /> : indice + 1}
                </span>
                <span className={`text-[11px] font-semibold ${indice === etapa ? "text-foreground" : "text-muted-foreground"}`}>{rotulo}</span>
              </button>
              {indice < ETAPAS.length - 1 && <span className={`mx-2 mb-5 h-px flex-1 ${indice < etapa ? "bg-primary" : "bg-border"}`} />}
            </li>
          ))}
        </ol>
      </nav>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-card sm:p-6" aria-labelledby="wizard-etapa-titulo">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Etapa {etapa + 1} de 7</p>
          <h2 id="wizard-etapa-titulo" className="mt-1 font-display text-2xl font-bold">{ETAPAS[etapa]}</h2>
        </div>

        {etapa === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <WizardField id="wizard-nome" label="Nome da competição" required>
              <Input id="wizard-nome" value={form.nome} onChange={(event) => atualizarNome(event.target.value)} placeholder="Ex.: Copa do Mundo Feminina 2027" autoFocus />
            </WizardField>
            <WizardField id="wizard-nome-curto" label="Nome curto" required>
              <Input id="wizard-nome-curto" value={form.nomeCurto} onChange={(event) => atualizar("nomeCurto", event.target.value)} placeholder="Ex.: Feminina 2027" />
            </WizardField>
            <WizardField id="wizard-slug" label="Identificador (slug)" required help="Usado no endereço. Letras minúsculas, números e _; nunca hífen.">
              <Input
                id="wizard-slug"
                className="font-mono"
                aria-invalid={form.slug !== "" && (!!erroSlug(form.slug) || slugDuplicado === form.slug)}
                aria-describedby="wizard-slug-erro"
                value={form.slug}
                onChange={(event) => { setSlugEditado(true); atualizar("slug", event.target.value); }}
                onBlur={() => { if (!erroSlug(form.slug)) void verificarSlug(); }}
                placeholder="feminina2027"
              />
              {form.slug !== "" && (erroSlug(form.slug) || slugDuplicado === form.slug) && (
                <p id="wizard-slug-erro" role="alert" className="text-xs font-medium text-destructive">
                  {erroSlug(form.slug) ?? MENSAGEM_SLUG_DUPLICADO}
                </p>
              )}
            </WizardField>
            <div className="flex items-start justify-between gap-4 rounded-xl border border-border p-3 sm:col-span-2">
              <label htmlFor="wizard-teaser" className="text-sm font-semibold">Mostrar card 'Em breve' no lobby enquanto rascunho?</label>
              <Switch id="wizard-teaser" checked={form.teaserNoLobby} onCheckedChange={(valor) => atualizar("teaserNoLobby", valor)} />
            </div>
            <WizardField id="wizard-formato" label="Formato" required>
              {carregandoFormatos ? <Skeleton className="h-9 w-full" /> : (
                <Select value={form.formato} onValueChange={atualizarFormato}>
                  <SelectTrigger id="wizard-formato"><SelectValue placeholder="Selecione um formato" /></SelectTrigger>
                  <SelectContent>
                    {formatos.map((formato) => (
                      <SelectItem key={formato.codigo} value={formato.codigo} disabled={!formato.disponivel}>
                        {formato.nome}{!formato.disponivel ? " — em breve" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {erroFormatos && <button type="button" className="text-left text-xs font-semibold text-destructive" onClick={() => recarregarFormatos()}>Não foi possível carregar os formatos. Tentar novamente.</button>}
            </WizardField>
            <WizardField id="wizard-pesquisa-prazo" label="Prazo da pesquisa" help="Opcional">
              <Input id="wizard-pesquisa-prazo" type="datetime-local" value={form.pesquisaPrazo} onChange={(event) => atualizar("pesquisaPrazo", event.target.value)} />
            </WizardField>
            <WizardField id="wizard-inscricoes-ate" label="Inscrições até" help="Opcional">
              <Input id="wizard-inscricoes-ate" type="datetime-local" value={form.inscricoesAte} onChange={(event) => atualizar("inscricoesAte", event.target.value)} />
            </WizardField>
            <WizardField id="wizard-inicio" label="Data de início" help="Opcional">
              <Input id="wizard-inicio" type="date" value={form.inicio} onChange={(event) => atualizar("inicio", event.target.value)} />
            </WizardField>
            <WizardField id="wizard-fim" label="Data de fim" help="Opcional">
              <Input id="wizard-fim" type="date" value={form.fim} onChange={(event) => atualizar("fim", event.target.value)} />
            </WizardField>
            <WizardField id="wizard-quorum" label="Quórum de quotas" help="Opcional; número inteiro maior que zero">
              <Input id="wizard-quorum" type="number" min="1" step="1" value={form.quorumQuotas} onChange={(event) => atualizar("quorumQuotas", event.target.value)} placeholder="Sem quórum" />
            </WizardField>
          </div>
        )}

        {etapa === ETAPA.fases && (
          <div className="space-y-5">
            {!formatoSelecionado ? (
              <p className="text-sm text-muted-foreground">Selecione um formato na etapa anterior.</p>
            ) : (
              <>
                <div className="space-y-3">
                  {formatoSelecionado.config.fases.filter((fase) => fase === "grupos" || fase === "final").map((fase) => (
                    <div key={fase} className="flex items-center gap-3 rounded-xl border border-border p-3 text-sm">
                      <Check className="h-4 w-4 shrink-0 text-primary" />
                      <span className="font-medium">{rotuloFase(fase)}</span>
                      <span className="ml-auto text-xs text-muted-foreground">sempre tem</span>
                    </div>
                  ))}
                  {fasesMataMata(formatoSelecionado).length > 0 && (
                    <WizardField id="wizard-primeira-fase" label="Primeira fase do mata-mata">
                      <Select
                        value={fasesMataMata(formatoSelecionado).find((fase) => form.fases.includes(fase)) ?? ""}
                        onValueChange={(fase) => atualizarCascata(fase, form.fases.includes("terceiro_lugar"))}
                      >
                        <SelectTrigger id="wizard-primeira-fase"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {fasesMataMata(formatoSelecionado).map((fase) => (
                            <SelectItem key={fase} value={fase}>{fase === "semi" ? "Semifinal" : rotuloFase(fase)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </WizardField>
                  )}
                  {formatoSelecionado.config.fases.includes("terceiro_lugar") && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                      <label htmlFor="wizard-terceiro-lugar" className="text-sm font-medium">Decisão de 3º lugar</label>
                      <Switch
                        id="wizard-terceiro-lugar"
                        checked={form.fases.includes("terceiro_lugar")}
                        onCheckedChange={(ligado) => atualizarCascata(fasesMataMata(formatoSelecionado).find((fase) => form.fases.includes(fase)) ?? "", ligado)}
                      />
                    </div>
                  )}
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <h3 className="font-display font-bold">Prévia do chaveamento</h3>
                  <p className="mt-2 break-words text-sm text-muted-foreground">{resumoChaveamento(form.fases)}</p>
                </div>
              </>
            )}
          </div>
        )}

        {etapa === ETAPA.financeiro && (
          <div className="grid gap-4 sm:grid-cols-2">
            <WizardField id="wizard-preco" label="Preço da quota" required>
              <div className="relative"><span className="absolute left-3 top-2 text-sm text-muted-foreground">R$</span><Input id="wizard-preco" className="pl-10" type="number" min="0.01" step="0.01" value={form.precoQuota} onChange={(event) => atualizar("precoQuota", event.target.value)} placeholder="50,00" autoFocus /></div>
            </WizardField>
            <WizardField id="wizard-limite-quotas" label="Limite de quotas por pereba" help="Opcional; deixe vazio para não limitar">
              <Input id="wizard-limite-quotas" type="number" min="1" step="1" value={form.limiteQuotas} onChange={(event) => atualizar("limiteQuotas", event.target.value)} placeholder="Sem limite" />
            </WizardField>
            <WizardField id="wizard-taxa-tipo" label="Taxa administrativa">
              <Select value={form.taxaAdminTipo} onValueChange={(valor: WizardCompeticaoForm["taxaAdminTipo"]) => atualizar("taxaAdminTipo", valor)}>
                <SelectTrigger id="wizard-taxa-tipo"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="nenhuma">Nenhuma</SelectItem>
                  <SelectItem value="absoluta">Absoluta (R$)</SelectItem>
                  <SelectItem value="percentual">Percentual (%)</SelectItem>
                </SelectContent>
              </Select>
            </WizardField>
            <WizardField id="wizard-taxa-valor" label="Valor da taxa" help={form.taxaAdminTipo === "nenhuma" ? "Não se aplica quando a taxa é nenhuma" : form.taxaAdminTipo === "percentual" ? "Percentual de 0 a 100" : "Valor em reais"}>
              <Input id="wizard-taxa-valor" type="number" min="0" step={form.taxaAdminTipo === "percentual" ? "0.01" : "0.01"} value={form.taxaAdminValor} disabled={form.taxaAdminTipo === "nenhuma"} onChange={(event) => atualizar("taxaAdminValor", event.target.value)} />
            </WizardField>
          </div>
        )}

        {etapa === ETAPA.pontuacao && (
          carregandoScore || (!pontuacao && !erroScore) ? <Skeleton className="h-48 w-full" /> : erroScore || !pontuacao ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"><p>Não foi possível carregar o preset da Copa 2026.</p><Button variant="outline" className="mt-3" onClick={() => recarregarScore()}>Tentar novamente</Button></div>
          ) : (
            <WizardPontuacao
              p={pontuacao}
              fases={form.fases}
              onChange={atualizarPontuacao}
              onTravaChange={atualizarTrava}
              onRestaurar={() => {
                if (!presetCopa) return;
                const preset = presetPontuacao(presetCopa);
                const trava = faseTravaPadrao(form.fases);
                setPontuacao({ ...preset, top4Trava: trava, top4Janelas: derivarTop4Janelas(form.fases, trava) });
              }}
            />
          )
        )}

        {etapa === ETAPA.papeis && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
              <div><label htmlFor="wizard-promotores" className="font-semibold">Competição terá promotores?</label><p className="mt-1 text-sm text-muted-foreground">Promotores podem convidar perebas e receber incentivos.</p></div>
              <Switch id="wizard-promotores" checked={form.permitePromotores} onCheckedChange={(valor) => atualizar("permitePromotores", valor)} />
            </div>
            {form.permitePromotores && (
              <div className="grid gap-4 rounded-xl border border-border bg-muted/20 p-4 sm:grid-cols-2">
                <WizardField id="wizard-incentivo-tipo" label="Tipo de incentivo">
                  <Select value={form.incentivoTipo} onValueChange={(valor: IncentivoTipoWizard) => atualizar("incentivoTipo", valor)}>
                    <SelectTrigger id="wizard-incentivo-tipo"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="desconto_quota">Desconto em quota</SelectItem>
                      <SelectItem value="quota_extra">Quota extra</SelectItem>
                      <SelectItem value="comissao">Comissão</SelectItem>
                    </SelectContent>
                  </Select>
                </WizardField>
                <WizardField id="wizard-incentivo-valor" label="Valor por adesão" help={AJUDA_INCENTIVO[form.incentivoTipo]}>
                  <Input id="wizard-incentivo-valor" type="number" min="0" step="0.01" value={form.incentivoValor} onChange={(event) => atualizar("incentivoValor", event.target.value)} />
                </WizardField>
                <div className="space-y-2">
                  <WizardField id="wizard-incentivo-teto" label="Teto por promotor" help="Valor inteiro; zero é um teto de zero">
                    <Input id="wizard-incentivo-teto" type="number" min="0" step="1" value={form.incentivoTeto} disabled={form.semTeto} onChange={(event) => atualizar("incentivoTeto", event.target.value)} />
                  </WizardField>
                  <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.semTeto} onCheckedChange={(valor) => atualizar("semTeto", valor === true)} /> Sem teto</label>
                </div>
                <WizardField id="wizard-limite-convites" label="Limite de convites por promotor" help="Entre 1 e 1000 convites pendentes">
                  <Input id="wizard-limite-convites" type="number" min="1" max="1000" step="1" value={form.limiteConvites} onChange={(event) => atualizar("limiteConvites", event.target.value)} />
                </WizardField>
              </div>
            )}
          </div>
        )}

        {etapa === ETAPA.regulamento && (
          <div className="space-y-4">
            <div className="flex gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p>Opcional. Este é um rascunho — o congelamento do regulamento acontece depois, pelo console da competição.</p>
            </div>
            <Tabs defaultValue="editar">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <TabsList><TabsTrigger value="editar">Editar</TabsTrigger><TabsTrigger value="visualizar">Visualizar</TabsTrigger></TabsList>
                <AlertDialog>
                  <AlertDialogTrigger asChild><Button type="button" variant="outline" size="sm">Recarregar template</Button></AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>Recarregar o template?</AlertDialogTitle><AlertDialogDescription>Suas edições no regulamento serão descartadas e o texto volta ao modelo com os valores atuais.</AlertDialogDescription></AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => setRegulamento(null)}>Recarregar</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
              <TabsContent value="editar">
                <Textarea aria-label="Regulamento em markdown" className="min-h-[360px] font-mono text-xs" value={textoRegulamento} onChange={(event) => setRegulamento(event.target.value)} />
              </TabsContent>
              <TabsContent value="visualizar">
                <div className="min-h-[360px] rounded-md border border-border p-4"><MarkdownView>{textoRegulamento}</MarkdownView></div>
              </TabsContent>
            </Tabs>
            <p className="text-right text-xs text-muted-foreground">{textoRegulamento.length.toLocaleString("pt-BR")} caracteres{regulamento === null ? " · template automático" : " · editado"}</p>
          </div>
        )}

        {etapa === ETAPA.revisao && (
          <div className="space-y-5">
            <div className="flex gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p className="text-sm"><strong>A competição nasce em RASCUNHO</strong> — ela só aparece pros perebas quando você mudar o status.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Resumo titulo="Identidade" icon={Trophy} onEdit={() => irPara(0)} itens={[
                ["Nome", form.nome], ["Nome curto", form.nomeCurto], ["Identificador", form.slug],
                ["Formato", ROTULOS_FORMATO[form.formato] ?? formatos.find((item) => item.codigo === form.formato)?.nome ?? form.formato],
                ["Prazo da pesquisa", dataHora(form.pesquisaPrazo)], ["Inscrições até", dataHora(form.inscricoesAte)],
                ["Início", data(form.inicio)], ["Fim", data(form.fim)], ["Quórum", form.quorumQuotas || "Não definido"],
              ]} />
              <Resumo titulo="Fases" icon={Trophy} onEdit={() => irPara(ETAPA.fases)} itens={[
                ["Chaveamento", resumoChaveamento(form.fases)],
                ["Trava do Top 4", pontuacao?.top4Ligado ? `${rotuloFase(pontuacao.top4Trava)} em diante` : "Top 4 desligado"],
              ]} />
              <Resumo titulo="Financeiro" icon={CircleDollarSign} onEdit={() => irPara(ETAPA.financeiro)} itens={[
                ["Preço da quota", brl(form.precoQuota)],
                ["Taxa administrativa", form.taxaAdminTipo === "nenhuma" ? "Nenhuma" : `${form.taxaAdminValor}${form.taxaAdminTipo === "percentual" ? "%" : " (valor absoluto)"}`],
                ["Limite por pereba", form.limiteQuotas || "Sem limite"],
              ]} />
              <Resumo titulo="Pontuação" icon={Check} onEdit={() => irPara(ETAPA.pontuacao)} itens={pontuacao ? [
                ...linhasCanonicas(pontuacao.score).map((l): [string, string] => [l.rotulo, `${l.pontos} pts`]),
                ["Peso do jogo", `${pontuacao.pesoInicial} → ${pontuacao.pesoFinal}`],
                ["Aposta Top 4", pontuacao.top4Ligado ? `Ligada · teto ${pontuacao.top4Teto} pts` : "Desligada"],
              ] : []} />
              <Resumo titulo="Papéis" icon={Users} onEdit={() => irPara(ETAPA.papeis)} itens={form.permitePromotores ? [
                ["Promotores", "Sim"], ["Incentivo", form.incentivoTipo.replaceAll("_", " ")], ["Valor por adesão", form.incentivoTipo === "quota_extra" ? "Registro de R$ 0" : brl(form.incentivoValor)],
                ["Teto", form.semTeto ? "Sem teto" : brl(form.incentivoTeto)], ["Limite de convites", form.limiteConvites],
              ] : [["Promotores", "Não"]]} />
              <Resumo titulo="Regulamento" icon={FileText} onEdit={() => irPara(ETAPA.regulamento)} itens={[["Regulamento", textoRegulamento.trim() ? `Rascunho incluído (${textoRegulamento.length.toLocaleString("pt-BR")} caracteres)` : "Não incluído"]]} />
            </div>
          </div>
        )}

        {erroEtapa && <p role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{erroEtapa}</p>}

        <div className="mt-8 flex gap-3 border-t border-border pt-5">
          <Button type="button" variant="outline" className="flex-1 sm:flex-none" onClick={() => irPara(etapa - 1)} disabled={etapa === 0 || criar.isPending}><ArrowLeft /> Voltar</Button>
          <div className="flex-1 sm:hidden" />
          {etapa < ETAPAS.length - 1 ? (
            <Button type="button" className="flex-1 sm:flex-none" onClick={avancar} disabled={etapa === 0 && (carregandoFormatos || !!erroSlug(form.slug) || slugDuplicado === form.slug)}>
              Avançar {verificandoSlug && etapa === 0 ? <Loader2 className="animate-spin" /> : <ArrowRight />}
            </Button>
          ) : (
            <Button type="button" className="flex-1 sm:flex-none" onClick={criarCompeticao} disabled={criar.isPending || !scoreRules}>
              {criar.isPending ? <Loader2 className="animate-spin" /> : <Plus />} {criar.isPending ? "Criando..." : "Criar competição"}
            </Button>
          )}
        </div>
      </section>

      <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Nenhum dado é salvo antes da confirmação na revisão.</p>
    </div>
  );
}

function WizardField({ id, label, help, required, children }: { id: string; label: string; help?: string; required?: boolean; children: React.ReactNode }) {
  return <div className="min-w-0 space-y-1.5"><label htmlFor={id} className="text-sm font-semibold">{label}{required && <span className="text-destructive"> *</span>}</label>{children}{help && <p className="text-xs text-muted-foreground">{help}</p>}</div>;
}

function Resumo({ titulo, icon: Icon, itens, onEdit }: { titulo: string; icon: React.ElementType; itens: [string, string][]; onEdit: () => void }) {
  return (
    <article className="rounded-xl border border-border p-4">
      <div className="mb-3 flex items-center gap-2"><Icon className="h-4 w-4 text-primary" /><h3 className="mr-auto font-display font-bold">{titulo}</h3><button type="button" onClick={onEdit} className="text-xs font-semibold text-primary hover:underline">Editar</button></div>
      <dl className="space-y-2">{itens.map(([termo, valor]) => <div key={termo} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 text-xs"><dt className="text-muted-foreground">{termo}</dt><dd className="break-words text-right font-medium">{valor}</dd></div>)}</dl>
    </article>
  );
}

function NumeroInteiro({ id, label, value, min, onChange, help }: { id: string; label: string; value: number; min: number; onChange: (n: number) => void; help?: string }) {
  return (
    <WizardField id={id} label={label} help={help}>
      <Input id={id} type="number" min={min} step="1" value={Number.isFinite(value) ? value : ""} onChange={(event) => onChange(event.target.value === "" ? Number.NaN : Number(event.target.value))} />
    </WizardField>
  );
}

const COMPONENTES_SCORE: { chave: keyof ScoreRulesWizard; rotulo: string; help: string }[] = [
  { chave: "exato", rotulo: "Placar exato", help: "Total quando crava o placar" },
  { chave: "resultado", rotulo: "Resultado (portão)", help: "Vencedor ou empate — sem ele, zero" },
  { chave: "dif_gols", rotulo: "Bônus diferença de gols", help: "Somado ao resultado" },
  { chave: "gols_time", rotulo: "Bônus gols de um time", help: "Somado ao resultado" },
];

function WizardPontuacao({ p, fases, onChange, onTravaChange, onRestaurar }: { p: PontuacaoWizard; fases: string[]; onChange: (m: Partial<PontuacaoWizard>) => void; onTravaChange: (fase: string) => void; onRestaurar: () => void }) {
  const linhas = linhasCanonicas({
    exato: p.score.exato || 0, resultado: p.score.resultado || 0, dif_gols: p.score.dif_gols || 0, gols_time: p.score.gols_time || 0,
  });
  const janelas = montarTop4Windows(p);
  const ativas = p.top4Janelas.filter((janela) => !janela.bloqueada);
  const primeiraTravada = p.top4Janelas.find((janela) => janela.bloqueada);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">Começa com o preset da Copa 2026. Edite os componentes e confira a prévia.</p>
        <Button type="button" variant="outline" size="sm" onClick={onRestaurar}>Restaurar preset da Copa 2026</Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-3">
          {COMPONENTES_SCORE.map((c) => (
            <NumeroInteiro key={c.chave} id={`wizard-score-${c.chave}`} label={c.rotulo} help={c.help} min={0} value={p.score[c.chave]} onChange={(n) => onChange({ score: { ...p.score, [c.chave]: n } })} />
          ))}
        </div>
        <div className="rounded-xl border border-border bg-muted/30 p-4">
          <h3 className="font-display font-bold">Prévia por jogo</h3>
          <p className="mt-1 text-xs text-muted-foreground">Multiplicado pelo peso do jogo.</p>
          <ul className="mt-3 space-y-2">
            {linhas.map((l) => (
              <li key={l.rotulo} className="flex items-center justify-between gap-3 text-sm"><span className="text-muted-foreground">{l.rotulo}</span><strong className="font-display">{l.pontos} pts</strong></li>
            ))}
          </ul>
          <p className="mt-3 rounded-md bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{FRASE_PORTAO}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border p-4">
        <h3 className="font-display font-bold">Peso progressivo</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-sm">
          <NumeroInteiro id="wizard-peso-inicial" label="Peso inicial" min={1} value={p.pesoInicial} onChange={(n) => onChange({ pesoInicial: n })} />
          <NumeroInteiro id="wizard-peso-final" label="Peso final" min={1} value={p.pesoFinal} onChange={(n) => onChange({ pesoFinal: n })} />
        </div>
      </div>

      <div className="rounded-xl border border-border p-4">
        <div className="flex items-center justify-between gap-4">
          <div><label htmlFor="wizard-top4" className="font-display font-bold">Aposta Top 4</label><p className="text-xs text-muted-foreground">Aposta nos 4 primeiros, com eficácia por janela.</p></div>
          <Switch id="wizard-top4" checked={p.top4Ligado} onCheckedChange={(v) => onChange({ top4Ligado: v })} />
        </div>
        {p.top4Ligado && (
          <div className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:max-w-[200px]"><NumeroInteiro id="wizard-top4-teto" label="Teto (pts)" min={1} value={p.top4Teto} onChange={(n) => onChange({ top4Teto: n })} /></div>
              <WizardField id="wizard-top4-trava" label="Travar a partir de" help="Dessa fase em diante, a aposta fica bloqueada.">
                <Select value={p.top4Trava} onValueChange={onTravaChange}>
                  <SelectTrigger id="wizard-top4-trava"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {fases.filter((fase) => fase !== "terceiro_lugar").map((fase) => <SelectItem key={fase} value={fase}>{rotuloFase(fase)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </WizardField>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[280px] text-sm">
                <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1 font-semibold">Janela</th><th className="py-1 font-semibold">Eficácia</th><th className="py-1 text-right font-semibold">Máx.</th></tr></thead>
                <tbody>
                  {ativas.map((janela) => {
                    const indice = p.top4Janelas.findIndex((item) => item.fase === janela.fase);
                    return (
                      <tr key={janela.fase} className="border-t border-border">
                        <td className="py-2 pr-2">{janela.label}</td>
                        <td className="py-2 pr-2">
                          <div className="flex items-center gap-1"><Input aria-label={`Eficácia ${janela.label}`} className="h-8 w-20" type="number" min="0" max="100" step="1" value={Number.isFinite(janela.eficacia) ? janela.eficacia : ""} onChange={(event) => onChange({ top4Janelas: p.top4Janelas.map((item, indiceItem) => indiceItem === indice ? { ...item, eficacia: event.target.value === "" ? Number.NaN : Number(event.target.value) } : item) })} /><span className="text-xs">%</span></div>
                        </td>
                        <td className="py-2 text-right font-medium">{(janelas[indice]?.max_pontos ?? 0).toLocaleString("pt-BR")} pts</td>
                      </tr>
                    );
                  })}
                  {primeiraTravada && (
                    <tr className="border-t border-border bg-muted/30">
                      <td colSpan={3} className="py-3 text-xs font-semibold text-muted-foreground">{primeiraTravada.label} em diante — travado</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
