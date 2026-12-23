// Regras puras da carga de jogos (parser + validador client-side).
// Espelham a RPC `importar_jogos`: numero_jogo >= 1, fase dentro das fases da
// competição, casa/fora obrigatórios (TBD permitido) e data_jogo obrigatória.

export const COLUNAS_JOGOS = [
  "numero_jogo",
  "fase",
  "data_jogo",
  "casa",
  "fora",
  "estadio",
  "cidade",
  "slot_casa",
  "slot_visitante",
  "peso",
] as const;
export type ColunaJogo = (typeof COLUNAS_JOGOS)[number];
/** Colunas da planilha modelo: `peso` fica de fora (continua aceito se vier no arquivo). */
export const COLUNAS_MODELO: ColunaJogo[] = COLUNAS_JOGOS.filter((c) => c !== "peso");
export const AJUDA_PESO =
  "O peso é calculado automaticamente pelo modelo da competição; informe a coluna peso só para forçar um valor.";
export const PESO_AUTOMATICO = "automático";
/** O que a prévia mostra na coluna peso: o valor do arquivo ou "automático". */
export const rotuloPesoPrevia = (valor: string) => (valor.trim() ? valor.trim() : PESO_AUTOMATICO);
export const COLUNAS_OBRIGATORIAS: ColunaJogo[] = ["numero_jogo", "fase", "data_jogo", "casa", "fora"];
export const STATUS_IMPORTAVEIS = ["rascunho", "pesquisa", "inscricoes"];

/** Brasília não tem horário de verão desde 2019: offset fixo. */
const OFFSET_BRASILIA = "-03:00";

export type JogoImportavel = {
  numero_jogo: number;
  fase: string;
  data_jogo: string;
  casa: string;
  fora: string;
  hora_definida: boolean;
  estadio?: string;
  cidade?: string;
  slot_casa?: string;
  slot_visitante?: string;
  peso?: number;
};

export type LinhaPrevia = {
  /** Linha no arquivo (cabeçalho = 1, primeira linha de dados = 2). */
  linha: number;
  valores: Record<ColunaJogo, string>;
  jogo: JogoImportavel | null;
  erros: string[];
};

export type ResultadoLeitura =
  | { ok: true; linhas: Record<ColunaJogo, unknown>[] }
  | { ok: false; erro: string };

const p2 = (n: number) => String(n).padStart(2, "0");

function montarIso(a: number, m: number, d: number, h: number, min: number): string | null {
  if (m < 1 || m > 12 || d < 1 || d > 31 || h < 0 || h > 23 || min < 0 || min > 59 || a < 1900) return null;
  const conf = new Date(Date.UTC(a, m - 1, d));
  if (conf.getUTCFullYear() !== a || conf.getUTCMonth() !== m - 1 || conf.getUTCDate() !== d) return null;
  return `${a}-${p2(m)}-${p2(d)}T${p2(h)}:${p2(min)}:00${OFFSET_BRASILIA}`;
}

export type DataJogoLida = { iso: string; horaDefinida: boolean };

/**
 * Aceita ISO (com ou sem fuso), dd/mm/aaaa hh:mm (hora opcional) ou o número
 * serial de data do Excel. Sem fuso explícito, o horário é o de Brasília.
 * Sem hora, o jogo entra à meia-noite com `hora_definida = false`.
 */
export function parseDataJogo(valor: unknown): DataJogoLida | null {
  if (valor == null) return null;
  if (typeof valor === "number") {
    if (!Number.isFinite(valor) || valor < 1) return null;
    const ms = Math.round((valor * 86400000) / 60000) * 60000;
    const d = new Date(Date.UTC(1899, 11, 30) + ms);
    const iso = montarIso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes());
    return iso ? { iso, horaDefinida: !Number.isInteger(valor) } : null;
  }
  const texto = String(valor).trim();
  if (!texto) return null;

  const br = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T,]+(\d{1,2})[:h](\d{2}))?$/.exec(texto);
  if (br) {
    const iso = montarIso(Number(br[3]), Number(br[2]), Number(br[1]), Number(br[4] ?? 0), Number(br[5] ?? 0));
    return iso ? { iso, horaDefinida: br[4] != null } : null;
  }

  const isoM = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(Z|[+-]\d{2}:?\d{2})?)?$/.exec(texto);
  if (isoM) {
    const base = montarIso(Number(isoM[1]), Number(isoM[2]), Number(isoM[3]), Number(isoM[4] ?? 0), Number(isoM[5] ?? 0));
    if (!base) return null;
    const fuso = isoM[7];
    if (!fuso) return { iso: base, horaDefinida: isoM[4] != null };
    const fusoNorm = fuso === "Z" ? "Z" : fuso.includes(":") ? fuso : `${fuso.slice(0, 3)}:${fuso.slice(3)}`;
    return { iso: `${base.slice(0, 19)}${fusoNorm}`, horaDefinida: true };
  }
  return null;
}

const limparCabecalho = (c: string) => c.replace(/\ufeff/g, "").trim().toLowerCase();

/**
 * Normaliza o que veio do Papaparse/SheetJS (matriz: 1ª linha = cabeçalho) e
 * confere se as colunas obrigatórias existem. Linhas totalmente vazias somem.
 */
export function lerMatrizJogos(matriz: unknown[][]): ResultadoLeitura {
  const cabecalho = (matriz[0] ?? []).map((c) => limparCabecalho(String(c ?? "")));
  if (!cabecalho.some(Boolean)) return { ok: false, erro: "O arquivo está vazio." };
  const faltando = COLUNAS_OBRIGATORIAS.filter((c) => !cabecalho.includes(c));
  if (faltando.length) {
    return { ok: false, erro: `Colunas obrigatórias ausentes no cabeçalho: ${faltando.join(", ")}.` };
  }
  const linhas: Record<ColunaJogo, unknown>[] = [];
  for (const linha of matriz.slice(1)) {
    const vazia = linha.every((c) => c == null || String(c).trim() === "");
    const obj = {} as Record<ColunaJogo, unknown>;
    for (const col of COLUNAS_JOGOS) {
      const i = cabecalho.indexOf(col);
      obj[col] = i >= 0 ? linha[i] : undefined;
    }
    // mantém a posição da linha no arquivo mesmo pulando as vazias
    linhas.push(vazia ? (null as unknown as Record<ColunaJogo, unknown>) : obj);
  }
  if (!linhas.some(Boolean)) return { ok: false, erro: "O arquivo só tem o cabeçalho, sem jogos." };
  return { ok: true, linhas };
}

const txt = (v: unknown) => (v == null ? "" : String(v).trim());

/**
 * Valida todas as linhas. `numerosOcupados` são números de jogo que já existem
 * na competição e que NÃO serão removidos nesse envio.
 */
export function validarJogos(
  linhas: (Record<ColunaJogo, unknown> | null)[],
  fases: string[],
  numerosOcupados: number[] = [],
): LinhaPrevia[] {
  const contagem = new Map<number, number>();
  for (const l of linhas) {
    if (!l) continue;
    const n = Number(txt(l.numero_jogo));
    if (Number.isInteger(n)) contagem.set(n, (contagem.get(n) ?? 0) + 1);
  }
  const ocupados = new Set(numerosOcupados);
  const previa: LinhaPrevia[] = [];

  linhas.forEach((l, i) => {
    if (!l) return;
    const erros: string[] = [];
    const valores = {} as Record<ColunaJogo, string>;
    for (const col of COLUNAS_JOGOS) valores[col] = txt(l[col]);

    const numTxt = valores.numero_jogo;
    const numero = Number(numTxt);
    const numeroOk = numTxt !== "" && Number.isInteger(numero) && numero >= 1;
    if (!numeroOk) erros.push("numero_jogo precisa ser um número inteiro a partir de 1");
    else if ((contagem.get(numero) ?? 0) > 1) erros.push(`numero_jogo ${numero} repetido no arquivo`);
    else if (ocupados.has(numero)) erros.push(`já existe um jogo ${numero} nessa competição`);

    const fase = valores.fase.toLowerCase();
    valores.fase = fase;
    if (!fase) erros.push("fase obrigatória");
    else if (!fases.includes(fase)) erros.push(`fase "${fase}" não existe nessa competição`);

    if (!valores.casa) erros.push("casa obrigatória (use TBD se indefinido)");
    if (!valores.fora) erros.push("fora obrigatório (use TBD se indefinido)");

    const data = parseDataJogo(l.data_jogo);
    if (!valores.data_jogo) erros.push("data_jogo obrigatória");
    else if (!data) erros.push("data_jogo inválida (use dd/mm/aaaa hh:mm ou ISO)");

    let peso: number | undefined;
    if (valores.peso) {
      const p = Number(valores.peso);
      if (!Number.isInteger(p) || p < 1) erros.push("peso precisa ser um número inteiro a partir de 1");
      else peso = p;
    }

    let jogo: JogoImportavel | null = null;
    if (!erros.length && data) {
      jogo = {
        numero_jogo: numero,
        fase,
        data_jogo: data.iso,
        casa: valores.casa,
        fora: valores.fora,
        hora_definida: data.horaDefinida,
        ...(valores.estadio ? { estadio: valores.estadio } : {}),
        ...(valores.cidade ? { cidade: valores.cidade } : {}),
        ...(valores.slot_casa ? { slot_casa: valores.slot_casa } : {}),
        ...(valores.slot_visitante ? { slot_visitante: valores.slot_visitante } : {}),
        ...(peso != null ? { peso } : {}),
      };
    }
    previa.push({ linha: i + 2, valores, jogo, erros });
  });
  return previa;
}

export function contarPrevia(previa: LinhaPrevia[]) {
  const ok = previa.filter((l) => l.jogo).length;
  return { total: previa.length, ok, erro: previa.length - ok };
}

export const jogosValidos = (previa: LinhaPrevia[]) =>
  previa.flatMap((l) => (l.jogo ? [l.jogo] : []));

const FASES_SEM_MATA_MATA = ["grupos", "terceiro_lugar"];

/** CSV modelo: cabeçalho + 3 exemplos usando as fases da própria competição. */
export function gerarCsvModelo(fases: string[]): string {
  const faseGrupos = fases.includes("grupos") ? "grupos" : (fases[0] ?? "grupos");
  const faseMata = fases.find((f) => !FASES_SEM_MATA_MATA.includes(f)) ?? faseGrupos;
  const linhas = [
    COLUNAS_MODELO.join(","),
    `1,${faseGrupos},11/06/2027 16:00,Aurora FC,Estrela do Vale,,,,`,
    `2,${faseGrupos},12/06/2027 19:30,Porto Real,Serra Azul,Arena Central,São Paulo,,`,
    `49,${faseMata},28/06/2027 13:00,TBD,TBD,,,1A,2B`,
  ];
  return `${linhas.join("\r\n")}\r\n`;
}

/** ISO -> valor de <input type="datetime-local"> no horário de Brasília. */
export function isoParaBrasiliaLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const b = new Date(d.getTime() - 3 * 3600000);
  return `${b.getUTCFullYear()}-${p2(b.getUTCMonth() + 1)}-${p2(b.getUTCDate())}T${p2(b.getUTCHours())}:${p2(b.getUTCMinutes())}`;
}

/** Valor de <input type="datetime-local"> (horário de Brasília) -> ISO. */
export function brasiliaLocalParaIso(local: string): string | null {
  return parseDataJogo(local)?.iso ?? null;
}

export function formatarDataJogo(iso: string, horaDefinida = true): string {
  const l = isoParaBrasiliaLocal(iso);
  if (!l) return "—";
  const data = `${l.slice(8, 10)}/${l.slice(5, 7)}/${l.slice(0, 4)}`;
  return horaDefinida ? `${data} ${l.slice(11, 16)}` : `${data} (hora a definir)`;
}
