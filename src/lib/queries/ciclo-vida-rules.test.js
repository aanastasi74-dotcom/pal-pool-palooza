import { describe, expect, test } from "bun:test";
import { errataValida, mensagemErroCiclo, transicoesDisponiveis } from "./ciclo-vida-rules";

const destinos = (s) => transicoesDisponiveis(s).map((t) => t.para);

describe("transicoesDisponiveis — botões por status", () => {
  test("mapa exato da RPC mudar_status_competicao", () => {
    expect(destinos("rascunho")).toEqual(["pesquisa", "inscricoes"]);
    expect(destinos("pesquisa")).toEqual(["inscricoes", "rascunho"]);
    expect(destinos("inscricoes")).toEqual(["ativa", "pesquisa", "rascunho"]);
    expect(destinos("ativa")).toEqual(["encerrada"]);
    expect(destinos("encerrada")).toEqual(["arquivada"]);
  });

  test("arquivada, cancelada e status desconhecido não têm botão", () => {
    expect(destinos("arquivada")).toEqual([]);
    expect(destinos("cancelada")).toEqual([]);
    expect(destinos("qualquer")).toEqual([]);
  });

  test("cancelada nunca é oferecida como destino", () => {
    for (const s of ["rascunho", "pesquisa", "inscricoes", "ativa", "encerrada", "arquivada", "cancelada"]) {
      expect(destinos(s)).not.toContain("cancelada");
    }
  });

  test("voltar é marcado para confirmação reforçada", () => {
    const volta = (s) => transicoesDisponiveis(s).filter((t) => t.volta).map((t) => t.para);
    expect(volta("rascunho")).toEqual([]);
    expect(volta("pesquisa")).toEqual(["rascunho"]);
    expect(volta("inscricoes")).toEqual(["pesquisa", "rascunho"]);
    expect(volta("ativa")).toEqual([]);
    expect(transicoesDisponiveis("inscricoes").find((t) => t.para === "rascunho").rotulo).toBe("Voltar para Rascunho");
  });

  test("consequências de cada avanço", () => {
    const c = (de, para) => transicoesDisponiveis(de).find((t) => t.para === para).consequencia;
    expect(c("rascunho", "pesquisa")).toBe("Pesquisa: card com termômetro aparece no lobby.");
    expect(c("rascunho", "inscricoes")).toBe("Inscrições: perebas podem comprar quotas.");
    expect(c("inscricoes", "ativa")).toBe("Ativa: competição no ar, palpites abertos.");
    expect(c("ativa", "encerrada")).toBe("Encerrada: vira somente leitura.");
    expect(c("encerrada", "arquivada")).toBe("Arquivada: congela tudo.");
  });

  test("ativar, encerrar e arquivar não têm caminho de volta", () => {
    const sv = (de, para) => transicoesDisponiveis(de).find((t) => t.para === para).semVolta;
    expect(sv("inscricoes", "ativa")).toBe(true);
    expect(sv("ativa", "encerrada")).toBe(true);
    expect(sv("encerrada", "arquivada")).toBe(true);
    expect(sv("rascunho", "pesquisa")).toBe(false);
    expect(sv("rascunho", "inscricoes")).toBe(false);
  });
});

describe("erros e errata", () => {
  test("erros da RPC viram pt-BR", () => {
    expect(mensagemErroCiclo("sem_jogos")).toBe("Carregue a tabela de jogos antes de ativar");
    expect(mensagemErroCiclo("regulamento_vazio")).toBe("Escreva o regulamento antes de congelar");
    expect(mensagemErroCiclo("ja_congelado")).toBe("O regulamento já está congelado");
    expect(mensagemErroCiclo("texto_curto")).toBe("Descreva a errata com pelo menos 10 caracteres");
    expect(mensagemErroCiclo("codigo_novo")).toBe("codigo_novo");
    expect(mensagemErroCiclo(undefined)).toBe("Algo deu errado");
  });

  test("errata exige 10 caracteres úteis", () => {
    expect(errataValida("   curto   ")).toBe(false);
    expect(errataValida("123456789")).toBe(false);
    expect(errataValida("1234567890")).toBe(true);
  });
});
