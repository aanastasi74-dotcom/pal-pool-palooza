// Regras puras do ciclo de vida da competição e do regulamento.
// O mapa espelha a RPC `mudar_status_competicao`; cancelamento tem fluxo próprio.

export const ORDEM_STATUS = ["rascunho", "pesquisa", "inscricoes", "ativa", "encerrada", "arquivada"] as const;

export const TRANSICOES: Record<string, string[]> = {
  rascunho: ["pesquisa", "inscricoes"],
  pesquisa: ["inscricoes", "rascunho"],
  inscricoes: ["ativa", "pesquisa", "rascunho"],
  ativa: ["encerrada"],
  encerrada: ["arquivada"],
};

export const ROTULOS_STATUS: Record<string, string> = {
  rascunho: "Rascunho",
  pesquisa: "Pesquisa",
  inscricoes: "Inscrições",
  ativa: "Ativa",
  encerrada: "Encerrada",
  arquivada: "Arquivada",
  cancelada: "Cancelada",
};
export const rotuloStatus = (s: string) => ROTULOS_STATUS[s] ?? s;

const posicao = (s: string) => (ORDEM_STATUS as readonly string[]).indexOf(s);

/** Voltar = ir para um status anterior na ordem do ciclo (pede confirmação reforçada). */
export const ehVolta = (de: string, para: string) => posicao(para) >= 0 && posicao(para) < posicao(de);

/** Sem caminho de volta: o destino não permite retornar ao status de origem. */
export const semVolta = (de: string, para: string) => !(TRANSICOES[para] ?? []).includes(de);

const ACAO_AVANCO: Record<string, string> = {
  pesquisa: "Abrir pesquisa",
  inscricoes: "Abrir inscrições",
  ativa: "Ativar competição",
  encerrada: "Encerrar competição",
  arquivada: "Arquivar competição",
};

const CONSEQUENCIA_AVANCO: Record<string, string> = {
  pesquisa: "Pesquisa: card com termômetro aparece no lobby.",
  inscricoes: "Inscrições: perebas podem comprar quotas.",
  ativa: "Ativa: competição no ar, palpites abertos.",
  encerrada: "Encerrada: vira somente leitura.",
  arquivada: "Arquivada: congela tudo.",
};

const CONSEQUENCIA_VOLTA: Record<string, string> = {
  rascunho:
    "Voltar para Rascunho: a competição sai do lobby e deixa de receber manifestações e compras de quotas. O que já foi registrado não é apagado.",
  pesquisa:
    "Voltar para Pesquisa: as inscrições fecham — perebas deixam de poder comprar quotas — e o card com termômetro volta ao lobby. O que já foi registrado não é apagado.",
};

export type TransicaoCiclo = {
  para: string;
  rotulo: string;
  consequencia: string;
  volta: boolean;
  semVolta: boolean;
};

/** Botões exibidos no card: só as transições válidas a partir do status atual. */
export function transicoesDisponiveis(status: string): TransicaoCiclo[] {
  return (TRANSICOES[status] ?? []).map((para) => {
    const volta = ehVolta(status, para);
    return {
      para,
      volta,
      semVolta: semVolta(status, para),
      rotulo: volta ? `Voltar para ${rotuloStatus(para)}` : (ACAO_AVANCO[para] ?? rotuloStatus(para)),
      consequencia: (volta ? CONSEQUENCIA_VOLTA[para] : CONSEQUENCIA_AVANCO[para]) ?? `Novo status: ${rotuloStatus(para)}.`,
    };
  });
}

const ERROS_CICLO: Record<string, string> = {
  sem_permissao: "Você não tem permissão para essa ação",
  competicao_nao_encontrada: "Competição não encontrada",
  sem_jogos: "Carregue a tabela de jogos antes de ativar",
  transicao_invalida: "Essa mudança de status não é permitida a partir do status atual",
  use_cancelar_competicao: "O cancelamento tem fluxo próprio: use a zona de perigo no fim da página",
  regulamento_vazio: "Escreva o regulamento antes de congelar",
  ja_congelado: "O regulamento já está congelado",
  nao_congelado: "O regulamento ainda não foi congelado — edite o texto direto",
  texto_curto: "Descreva a errata com pelo menos 10 caracteres",
};

export const mensagemErroCiclo = (erro: string | null | undefined, fallback = "Algo deu errado") =>
  ERROS_CICLO[erro ?? ""] ?? erro ?? fallback;

export const ERRATA_MINIMO = 10;
export const errataValida = (texto: string) => texto.trim().length >= ERRATA_MINIMO;
