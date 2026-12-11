export type FormatoWizard = {
  codigo: string;
  nome: string;
  disponivel: boolean;
  config: {
    fases: string[];
    fases_opcionais: string[];
  };
};

export const ROTULOS_FASES: Record<string, string> = {
  grupos: "Grupos",
  round_of_64: "Round of 64",
  round_of_32: "Round of 32",
  oitavas: "Oitavas",
  quartas: "Quartas",
  semi: "Semi",
  terceiro_lugar: "Decisão de 3º lugar",
  final: "Final",
};

export function rotuloFase(fase: string) {
  return ROTULOS_FASES[fase] ?? fase.replaceAll("_", " ");
}

export function fasesObrigatorias(formato: FormatoWizard | undefined) {
  if (!formato) return [];
  return formato.config.fases.filter((fase) => !formato.config.fases_opcionais.includes(fase));
}

export function fasesMataMata(formato: FormatoWizard | undefined) {
  return formato?.config.fases.filter((fase) => !["grupos", "terceiro_lugar", "final"].includes(fase)) ?? [];
}

export function primeiraFasePadrao(formato: FormatoWizard | undefined) {
  const fases = fasesMataMata(formato);
  return fases.includes("oitavas") ? "oitavas" : fases[0] ?? "";
}

/** A primeira fase inclui toda a cascata; o terceiro lugar é independente. */
export function montarFasesCompeticao(formato: FormatoWizard | undefined, primeiraFase = primeiraFasePadrao(formato), terceiroLugar = false) {
  if (!formato) return [];
  const obrigatorias = fasesObrigatorias(formato);
  const mataMata = fasesMataMata(formato);
  const indice = mataMata.indexOf(primeiraFase);
  const cascata = indice >= 0 ? mataMata.slice(indice) : [];
  return formato.config.fases.filter((fase) => obrigatorias.includes(fase) || cascata.includes(fase) || (fase === "terceiro_lugar" && terceiroLugar));
}

export function resumoChaveamento(fases: string[]) {
  const principal = fases.filter((fase) => fase !== "terceiro_lugar").map(rotuloFase).join(" → ");
  return `${principal}${fases.includes("terceiro_lugar") ? " (+ decisão de 3º lugar)" : ""}`;
}

export function faseTravaPadrao(fases: string[]) {
  if (fases.includes("oitavas")) return "oitavas";
  return fases.find((fase) => fase !== "grupos" && fase !== "terceiro_lugar") ?? fases.find((fase) => fase !== "terceiro_lugar") ?? "";
}

export type IncentivoTipoWizard = "desconto_quota" | "quota_extra" | "comissao";

export type WizardCompeticaoForm = {
  nome: string;
  nomeCurto: string;
  slug: string;
  formato: string;
  fases: string[];
  pesquisaPrazo: string;
  inscricoesAte: string;
  inicio: string;
  fim: string;
  quorumQuotas: string;
  precoQuota: string;
  taxaAdminTipo: "nenhuma" | "absoluta" | "percentual";
  taxaAdminValor: string;
  limiteQuotas: string;
  permitePromotores: boolean;
  incentivoTipo: IncentivoTipoWizard;
  incentivoValor: string;
  incentivoTeto: string;
  semTeto: boolean;
  limiteConvites: string;
  teaserNoLobby: boolean;
};

export const wizardFormInicial: WizardCompeticaoForm = {
  nome: "",
  nomeCurto: "",
  slug: "",
  formato: "",
  fases: [],
  pesquisaPrazo: "",
  inscricoesAte: "",
  inicio: "",
  fim: "",
  quorumQuotas: "",
  precoQuota: "",
  taxaAdminTipo: "nenhuma",
  taxaAdminValor: "0",
  limiteQuotas: "",
  permitePromotores: false,
  incentivoTipo: "desconto_quota",
  incentivoValor: "0",
  incentivoTeto: "0",
  semTeto: false,
  limiteConvites: "30",
  teaserNoLobby: false,
};

export const SLUG_REGEX = /^[a-z0-9_]+$/;
export const MENSAGEM_SLUG_INVALIDO = "Use só letras minúsculas, números e _ — sem hífen, espaço ou acento";

export function erroSlug(slug: string) {
  return SLUG_REGEX.test(slug) ? null : MENSAGEM_SLUG_INVALIDO;
}

export const AJUDA_INCENTIVO: Record<IncentivoTipoWizard, string> = {
  comissao: "R$ por convidado que aderir (pagar quota)",
  desconto_quota: "R$ de desconto na própria quota do promotor",
  quota_extra: "A cada X adesões de convidados, o promotor ganha 1 quota grátis — o valor é o X",
};

export function gerarSlug(nome: string) {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function numeroOpcionalValido(valor: string, inteiro = false) {
  if (!valor.trim()) return true;
  const numero = Number(valor);
  return Number.isFinite(numero) && numero >= 1 && (!inteiro || Number.isInteger(numero));
}

export function validarEtapaWizard(
  etapa: number,
  form: WizardCompeticaoForm,
  formatos: FormatoWizard[],
  scoreRules: Record<string, unknown> | undefined,
) {
  if (etapa === 0) {
    if (!form.nome.trim() || !form.nomeCurto.trim()) return "Preencha o nome e o nome curto.";
    const slugInvalido = erroSlug(form.slug);
    if (slugInvalido) return slugInvalido;
    const formato = formatos.find((item) => item.codigo === form.formato);
    if (!formato?.disponivel) return "Selecione um formato disponível.";
    if (form.inicio && form.fim && form.fim < form.inicio) return "A data de fim deve ser posterior ou igual à data de início.";
    if (!numeroOpcionalValido(form.quorumQuotas, true)) return "O quórum deve ser um número inteiro maior que zero.";
  }
  if (etapa === 1) {
    const formato = formatos.find((item) => item.codigo === form.formato);
    if (!formato) return "Selecione um formato antes de configurar as fases.";
    const primeira = fasesMataMata(formato).find((fase) => form.fases.includes(fase));
    const esperadas = montarFasesCompeticao(formato, primeira, form.fases.includes("terceiro_lugar"));
    if (form.fases.length !== esperadas.length || form.fases.some((fase, indice) => fase !== esperadas[indice])) {
      return "Revise as fases da competição.";
    }
  }
  if (etapa === 2) {
    const preco = Number(form.precoQuota);
    if (!form.precoQuota.trim() || !Number.isFinite(preco) || preco <= 0) return "Informe um preço de quota maior que zero.";
    if (form.taxaAdminTipo !== "nenhuma") {
      const taxa = Number(form.taxaAdminValor);
      if (!form.taxaAdminValor.trim() || !Number.isFinite(taxa) || taxa < 0) return "Informe uma taxa administrativa válida.";
      if (form.taxaAdminTipo === "percentual" && taxa > 100) return "A taxa percentual não pode ser maior que 100%.";
    }
    if (!numeroOpcionalValido(form.limiteQuotas, true)) return "O limite de quotas deve ser um número inteiro maior que zero.";
  }
  if (etapa === 3 && (!scoreRules || Object.keys(scoreRules).length === 0)) {
    return "Não foi possível carregar o preset de pontuação da Copa 2026. Tente novamente.";
  }
  if (etapa === 4 && form.permitePromotores) {
    const valor = Number(form.incentivoValor);
    if (!form.incentivoValor.trim() || !Number.isFinite(valor) || valor < 0) return "Informe um valor de incentivo válido.";
    if (!form.semTeto) {
      const teto = Number(form.incentivoTeto);
      if (!form.incentivoTeto.trim() || !Number.isInteger(teto) || teto < 0) return "O teto deve ser um número inteiro maior ou igual a zero.";
    }
    const limite = Number(form.limiteConvites);
    if (!Number.isInteger(limite) || limite < 1 || limite > 1000) return "O limite de convites deve ser um inteiro entre 1 e 1000.";
  }
  return null;
}

function adicionarSePreenchido(destino: Record<string, unknown>, chave: string, valor: string, numero = false) {
  if (valor.trim()) destino[chave] = numero ? Number(valor) : valor;
}

export function montarPayloadWizard(
  form: WizardCompeticaoForm,
  scoreRules: Record<string, unknown>,
  extras: { settingsPontuacao?: Record<string, unknown>; regulamentoMd?: string } = {},
) {
  const competicao: Record<string, unknown> = {
    nome: form.nome.trim(),
    nome_curto: form.nomeCurto.trim(),
    slug: form.slug,
    formato: form.formato,
    preco_quota: Number(form.precoQuota),
    taxa_admin_tipo: form.taxaAdminTipo,
    taxa_admin_valor: form.taxaAdminTipo === "nenhuma" ? 0 : Number(form.taxaAdminValor),
  };
  adicionarSePreenchido(competicao, "pesquisa_prazo", form.pesquisaPrazo ? new Date(form.pesquisaPrazo).toISOString() : "");
  adicionarSePreenchido(competicao, "inscricoes_ate", form.inscricoesAte ? new Date(form.inscricoesAte).toISOString() : "");
  adicionarSePreenchido(competicao, "inicio", form.inicio);
  adicionarSePreenchido(competicao, "fim", form.fim);
  adicionarSePreenchido(competicao, "quorum_quotas", form.quorumQuotas, true);
  adicionarSePreenchido(competicao, "limite_quotas_pereba", form.limiteQuotas, true);
  if (extras.regulamentoMd?.trim()) competicao.regulamento_md = extras.regulamentoMd;

  const settings: Record<string, unknown> = {
    score_rules: scoreRules,
    permite_promotor: form.permitePromotores,
    teaser_no_lobby: form.teaserNoLobby,
    fases: [...form.fases],
    ...(extras.settingsPontuacao ?? {}),
  };
  if (form.permitePromotores) {
    settings.promotor_incentivo = {
      tipo: form.incentivoTipo,
      valor: Number(form.incentivoValor),
      ...(form.semTeto ? {} : { teto: Number(form.incentivoTeto) }),
    };
    settings.promotor_limite_convites = Number(form.limiteConvites);
  }
  return { competicao, settings };
}
