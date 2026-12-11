import { TOP4_REGRA_DEFAULT, type Top4Regra } from "@/lib/top4-rules";
import { resumoChaveamento, rotuloFase } from "@/lib/queries/wizard-competicao-rules";

/** Nomes legados exigidos pelo motor de pontuação; não são os nomes das fases dos jogos. */
export const MAPA_FASE_TOP4: Record<string, string> = {
  grupos: "grupos",
  round_of_64: "round_64",
  round_of_32: "round_32",
  oitavas: "oitavas",
  quartas: "quartas",
  semi: "semis",
  final: "final",
};

export type JanelaTop4Wizard = { fase: string; label: string; eficacia: number; bloqueada: boolean };

/** Componentes ADITIVOS atrás do portão do resultado (shape idêntico à Copa). */
export type ScoreRulesWizard = { exato: number; resultado: number; dif_gols: number; gols_time: number };
export type PesoProgressivoWizard = {
  inicial: number;
  final: number;
  peso_final: number;
  incremento_dia: number;
  incremento_por_dia: number;
};

export type PontuacaoWizard = {
  score: ScoreRulesWizard;
  pesoInicial: number;
  pesoFinal: number;
  top4Ligado: boolean;
  top4Teto: number;
  top4Trava: string;
  top4Janelas: JanelaTop4Wizard[];
};

export const SCORE_PRESET_FALLBACK: ScoreRulesWizard = { exato: 12, resultado: 4, dif_gols: 2, gols_time: 1 };
export const TOP4_TETO_PADRAO = 4000;

const inteiro = (valor: unknown, padrao: number) => {
  const n = Number(valor);
  return Number.isFinite(n) ? Math.round(n) : padrao;
};

export function presetPontuacao(copa?: {
  score_rules?: unknown;
  peso_progressivo?: unknown;
  top4_windows?: unknown;
}): PontuacaoWizard {
  const s = (copa?.score_rules ?? {}) as Record<string, unknown>;
  const p = (copa?.peso_progressivo ?? {}) as Record<string, unknown>;
  const janelas = Array.isArray(copa?.top4_windows) && copa.top4_windows.length > 0
    ? (copa.top4_windows as Top4Regra[])
    : TOP4_REGRA_DEFAULT;
  const primeira = janelas.find((j) => !j.bloqueada && Number(j.eficacia) > 0);
  const teto = primeira ? Math.round((Number(primeira.max_pontos) * 100) / Number(primeira.eficacia)) : TOP4_TETO_PADRAO;
  return {
    score: {
      exato: inteiro(s.exato, SCORE_PRESET_FALLBACK.exato),
      resultado: inteiro(s.resultado, SCORE_PRESET_FALLBACK.resultado),
      dif_gols: inteiro(s.dif_gols, SCORE_PRESET_FALLBACK.dif_gols),
      gols_time: inteiro(s.gols_time, SCORE_PRESET_FALLBACK.gols_time),
    },
    pesoInicial: inteiro(p.inicial, 1),
    pesoFinal: inteiro(p.final ?? p.peso_final, 1),
    top4Ligado: true,
    top4Teto: Number.isFinite(teto) && teto > 0 ? teto : TOP4_TETO_PADRAO,
    top4Trava: "oitavas",
    top4Janelas: janelas.map((j) => ({ fase: j.fase, label: j.label, eficacia: inteiro(j.eficacia, 0), bloqueada: !!j.bloqueada })),
  };
}

/** As 5 únicas pontuações possíveis. Errou o resultado, zerou. */
export function linhasCanonicas(score: ScoreRulesWizard): { rotulo: string; pontos: number }[] {
  return [
    { rotulo: "Placar exato", pontos: score.exato },
    { rotulo: "Resultado + diferença de gols", pontos: score.resultado + score.dif_gols },
    { rotulo: "Resultado + gols de um dos times", pontos: score.resultado + score.gols_time },
    { rotulo: "Só o resultado", pontos: score.resultado },
    { rotulo: "Errou o resultado", pontos: 0 },
  ];
}
export const FRASE_PORTAO = "Errou o resultado, zerou.";

export function derivarTop4Janelas(fases: string[], trava: string, atuais: JanelaTop4Wizard[] = []): JanelaTop4Wizard[] {
  const fasesDeAposta = fases.filter((fase) => fase !== "terceiro_lugar" && MAPA_FASE_TOP4[fase]);
  const indiceTrava = fasesDeAposta.indexOf(trava);
  const janelas: JanelaTop4Wizard[] = [{ fase: "antes_copa", label: "Antes da Copa", eficacia: 100, bloqueada: false }];
  fasesDeAposta.forEach((fase, indice) => {
    const legado = MAPA_FASE_TOP4[fase]!;
    const bloqueada = indiceTrava >= 0 && indice >= indiceTrava;
    const anterior = atuais.find((janela) => janela.fase === legado);
    const padrao = Math.round(100 / (2 ** (indice + 1)));
    const eficacia = !bloqueada && anterior && !anterior.bloqueada && Number.isFinite(anterior.eficacia) ? anterior.eficacia : padrao;
    janelas.push({ fase: legado, label: rotuloFase(fase), eficacia: bloqueada ? 0 : eficacia, bloqueada });
  });
  const antes = atuais.find((janela) => janela.fase === "antes_copa");
  if (antes && Number.isFinite(antes.eficacia)) janelas[0]!.eficacia = antes.eficacia;
  return janelas;
}

export function montarTop4Windows(p: PontuacaoWizard): Top4Regra[] {
  return p.top4Janelas.map((j) => {
    const eficacia = j.bloqueada ? 0 : j.eficacia;
    return { fase: j.fase, label: j.label, eficacia, bloqueada: j.bloqueada, max_pontos: Math.round((p.top4Teto * eficacia) / 100) };
  });
}

export function montarSettingsPontuacao(p: PontuacaoWizard): Record<string, unknown> {
  const settings: Record<string, unknown> = {
    score_rules: { exato: p.score.exato, resultado: p.score.resultado, dif_gols: p.score.dif_gols, gols_time: p.score.gols_time },
    peso_progressivo: {
      inicial: p.pesoInicial,
      final: p.pesoFinal,
      peso_final: p.pesoFinal,
      incremento_dia: 1,
      incremento_por_dia: 1,
    } satisfies PesoProgressivoWizard,
  };
  if (p.top4Ligado) settings.top4_windows = montarTop4Windows(p);
  return settings;
}

export function validarPontuacao(p: PontuacaoWizard): string | null {
  const ints = [p.score.exato, p.score.resultado, p.score.dif_gols, p.score.gols_time];
  if (ints.some((n) => !Number.isInteger(n) || n < 0)) return "Os pontos devem ser inteiros maiores ou iguais a zero.";
  if (!Number.isInteger(p.pesoInicial) || !Number.isInteger(p.pesoFinal) || p.pesoInicial < 1) return "Os pesos devem ser inteiros maiores ou iguais a 1.";
  if (p.pesoFinal < p.pesoInicial) return "O peso final deve ser maior ou igual ao inicial.";
  if (p.top4Ligado) {
    if (!Number.isInteger(p.top4Teto) || p.top4Teto < 1) return "O teto do Top 4 deve ser um inteiro maior que zero.";
    if (p.top4Janelas.some((j) => !j.bloqueada && (!Number.isInteger(j.eficacia) || j.eficacia < 0 || j.eficacia > 100))) {
      return "As eficácias devem ser inteiros entre 0 e 100.";
    }
  }
  return null;
}

const brl = (n: number) => (Number.isFinite(n) ? n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "—");

export function gerarTemplateRegulamento(args: {
  nome: string;
  pontuacao: PontuacaoWizard;
  precoQuota: string;
  limiteQuotas: string;
  fases?: string[];
}): string {
  const { pontuacao: p } = args;
  const linhas = linhasCanonicas(p.score).map((l) => `- **${l.rotulo}:** ${l.pontos} pts`).join("\n");
  const janelasTop4 = montarTop4Windows(p);
  const ativasTop4 = janelasTop4.filter((janela) => !janela.bloqueada);
  const primeiraTravada = janelasTop4.find((janela) => janela.bloqueada);
  const linhasTop4 = [
    ...ativasTop4.map((janela) => `- **${janela.label}:** ${janela.eficacia}% (até ${janela.max_pontos} pts)`),
    ...(primeiraTravada ? [`- **${primeiraTravada.label} em diante:** travado`] : []),
  ].join("\n");
  const top4 = p.top4Ligado
    ? `\n## Aposta Top 4\n\nCada pereba aposta nos 4 primeiros colocados. Teto de **${p.top4Teto} pts**, com eficácia conforme a janela em que a aposta é feita:\n\n${linhasTop4}\n`
    : "";
  const chaveamento = args.fases?.length ? `\nChaveamento: **${resumoChaveamento(args.fases)}**.\n` : "";
  return `# Regulamento — ${args.nome.trim() || "{nome da competição}"}

## Como funciona

Cada pereba palpita o placar dos jogos. Os pontos acumulados definem a classificação.
${chaveamento}
## Pontuação

O acerto do resultado (vencedor ou empate) é condição de entrada. ${FRASE_PORTAO}

${linhas}

Os pontos são multiplicados pelo peso do jogo, que cresce de **${p.pesoInicial}** a **${p.pesoFinal}** ao longo da competição.
${top4}
## Quotas e inscrição

- Preço da quota: **${brl(Number(args.precoQuota))}**
- Limite de quotas por pereba: **${args.limiteQuotas.trim() || "sem limite"}**

## Premiação

_Definir faixas._

## Pagamentos e devoluções

Pagamentos via PIX, com comprovante. Em caso de cancelamento, os valores pagos são devolvidos.

## Casos omissos

Casos omissos serão decididos pelo conselho.
`;
}
