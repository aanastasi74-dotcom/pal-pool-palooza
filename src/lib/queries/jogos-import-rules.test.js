import { describe, expect, test } from "bun:test";
import {
  COLUNAS_JOGOS,
  brasiliaLocalParaIso,
  contarPrevia,
  gerarCsvModelo,
  isoParaBrasiliaLocal,
  jogosValidos,
  lerMatrizJogos,
  parseDataJogo,
  validarJogos,
} from "./jogos-import-rules";

const fases = ["grupos", "oitavas", "quartas", "semi", "final"];
const linha = (over = {}) => ({
  numero_jogo: "1", fase: "grupos", data_jogo: "11/06/2027 16:00", casa: "Aurora FC", fora: "Estrela do Vale",
  estadio: "", cidade: "", slot_casa: "", slot_visitante: "", peso: "", ...over,
});

describe("parseDataJogo", () => {
  test("dd/mm/aaaa hh:mm vira ISO no fuso de Brasília", () => {
    expect(parseDataJogo("11/06/2027 16:00")).toEqual({ iso: "2027-06-11T16:00:00-03:00", horaDefinida: true });
    expect(parseDataJogo("1/7/2027 9:05")?.iso).toBe("2027-07-01T09:05:00-03:00");
    expect(new Date(parseDataJogo("11/06/2027 16:00").iso).toISOString()).toBe("2027-06-11T19:00:00.000Z");
  });
  test("dd/mm/aaaa sem hora marca hora a definir", () => {
    expect(parseDataJogo("11/06/2027")).toEqual({ iso: "2027-06-11T00:00:00-03:00", horaDefinida: false });
  });
  test("ISO com fuso é preservado; sem fuso assume Brasília", () => {
    expect(parseDataJogo("2027-06-11T19:00:00Z")?.iso).toBe("2027-06-11T19:00:00Z");
    expect(parseDataJogo("2027-06-11T16:00:00-0300")?.iso).toBe("2027-06-11T16:00:00-03:00");
    expect(parseDataJogo("2027-06-11T16:00")?.iso).toBe("2027-06-11T16:00:00-03:00");
    expect(parseDataJogo("2027-06-11 16:00:00")?.iso).toBe("2027-06-11T16:00:00-03:00");
  });
  test("serial de data do Excel", () => {
    // 46549 = 11/06/2027; + 16/24 = 16:00
    expect(parseDataJogo(46549 + 16 / 24)?.iso).toBe("2027-06-11T16:00:00-03:00");
    expect(parseDataJogo(46549)).toEqual({ iso: "2027-06-11T00:00:00-03:00", horaDefinida: false });
  });
  test("datas impossíveis ou em formato desconhecido são recusadas", () => {
    for (const v of ["31/02/2027 10:00", "11/13/2027 10:00", "11/06/2027 25:00", "amanhã", "", null, undefined, "06-11-2027"]) {
      expect(parseDataJogo(v)).toBeNull();
    }
  });
  test("ida e volta com o campo de data do diálogo de edição", () => {
    expect(isoParaBrasiliaLocal("2027-06-11T19:00:00.000Z")).toBe("2027-06-11T16:00");
    expect(brasiliaLocalParaIso("2027-06-11T16:00")).toBe("2027-06-11T16:00:00-03:00");
    expect(isoParaBrasiliaLocal("2027-06-12T01:30:00Z")).toBe("2027-06-11T22:30");
  });
});

describe("lerMatrizJogos", () => {
  test("exige as 5 colunas obrigatórias no cabeçalho", () => {
    const r = lerMatrizJogos([["numero_jogo", "fase", "casa", "fora"], ["1", "grupos", "A", "B"]]);
    expect(r).toEqual({ ok: false, erro: "Colunas obrigatórias ausentes no cabeçalho: data_jogo." });
  });
  test("colunas opcionais podem faltar; cabeçalho tolera BOM, espaços e maiúsculas", () => {
    const r = lerMatrizJogos([["\ufeffNumero_Jogo", " fase ", "data_jogo", "casa", "fora"], ["1", "grupos", "11/06/2027 16:00", "A", "B"]]);
    expect(r.ok).toBe(true);
    expect(validarJogos(r.linhas, fases)[0].jogo).toEqual({
      numero_jogo: 1, fase: "grupos", data_jogo: "2027-06-11T16:00:00-03:00", casa: "A", fora: "B", hora_definida: true,
    });
  });
  test("linhas vazias são ignoradas sem deslocar a numeração das linhas", () => {
    const r = lerMatrizJogos([[...COLUNAS_JOGOS], ["", "", "", "", ""], ["2", "grupos", "11/06/2027 16:00", "A", "B"]]);
    expect(validarJogos(r.linhas, fases).map((l) => l.linha)).toEqual([3]);
  });
  test("arquivo só com cabeçalho é recusado", () => {
    expect(lerMatrizJogos([[...COLUNAS_JOGOS]]).ok).toBe(false);
    expect(lerMatrizJogos([]).ok).toBe(false);
  });
});

describe("validarJogos", () => {
  test("linha válida gera o item do payload só com as chaves preenchidas", () => {
    const [l] = validarJogos([linha({ estadio: "Arena Central", cidade: "São Paulo", slot_casa: "1A", slot_visitante: "2B", peso: "2", casa: "TBD", fora: "TBD", fase: "Oitavas " })], fases);
    expect(l.erros).toEqual([]);
    expect(l.jogo).toEqual({
      numero_jogo: 1, fase: "oitavas", data_jogo: "2027-06-11T16:00:00-03:00", casa: "TBD", fora: "TBD", hora_definida: true,
      estadio: "Arena Central", cidade: "São Paulo", slot_casa: "1A", slot_visitante: "2B", peso: 2,
    });
  });
  test("fase fora das fases da competição", () => {
    const [l] = validarJogos([linha({ fase: "round_of_32" })], fases);
    expect(l.jogo).toBeNull();
    expect(l.erros).toEqual(['fase "round_of_32" não existe nessa competição']);
  });
  test("casa vazia e fora vazio", () => {
    const [l] = validarJogos([linha({ casa: "  ", fora: "" })], fases);
    expect(l.jogo).toBeNull();
    expect(l.erros).toEqual(["casa obrigatória (use TBD se indefinido)", "fora obrigatório (use TBD se indefinido)"]);
  });
  test("numero_jogo inválido", () => {
    for (const n of ["", "0", "-1", "1.5", "abc"]) {
      expect(validarJogos([linha({ numero_jogo: n })], fases)[0].erros).toEqual(["numero_jogo precisa ser um número inteiro a partir de 1"]);
    }
  });
  test("numero_jogo duplicado no arquivo é flagrado em todas as ocorrências", () => {
    const previa = validarJogos([linha({ numero_jogo: "7" }), linha({ numero_jogo: "8" }), linha({ numero_jogo: 7 })], fases);
    expect(previa.map((l) => l.erros)).toEqual([["numero_jogo 7 repetido no arquivo"], [], ["numero_jogo 7 repetido no arquivo"]]);
    expect(contarPrevia(previa)).toEqual({ total: 3, ok: 1, erro: 2 });
    expect(jogosValidos(previa).map((j) => j.numero_jogo)).toEqual([8]);
  });
  test("número já usado por um jogo que fica na competição", () => {
    expect(validarJogos([linha({ numero_jogo: "3" })], fases, [3])[0].erros).toEqual(["já existe um jogo 3 nessa competição"]);
    expect(validarJogos([linha({ numero_jogo: "3" })], fases, [])[0].erros).toEqual([]);
  });
  test("data ausente, data inválida e peso inválido", () => {
    expect(validarJogos([linha({ data_jogo: "" })], fases)[0].erros).toEqual(["data_jogo obrigatória"]);
    expect(validarJogos([linha({ data_jogo: "31/02/2027 10:00" })], fases)[0].erros).toEqual(["data_jogo inválida (use dd/mm/aaaa hh:mm ou ISO)"]);
    expect(validarJogos([linha({ peso: "0" })], fases)[0].erros).toEqual(["peso precisa ser um número inteiro a partir de 1"]);
  });
});

describe("gerarCsvModelo", () => {
  test("cabeçalho exato e 3 exemplos que passam na validação", () => {
    const csv = gerarCsvModelo(fases);
    const matriz = csv.trim().split("\r\n").map((l) => l.split(","));
    expect(matriz[0]).toEqual(["numero_jogo", "fase", "data_jogo", "casa", "fora", "estadio", "cidade", "slot_casa", "slot_visitante"]);
    expect(csv).not.toContain("peso");
    const r = lerMatrizJogos(matriz);
    const previa = validarJogos(r.linhas, fases);
    expect(contarPrevia(previa)).toEqual({ total: 3, ok: 3, erro: 0 });
    expect(previa[1].jogo.estadio).toBe("Arena Central");
    expect(previa[2].jogo).toMatchObject({ fase: "oitavas", casa: "TBD", fora: "TBD", slot_casa: "1A", slot_visitante: "2B" });
  });
});

describe("peso automático", () => {
  test("help explica que o peso é calculado e só se informa para forçar", async () => {
    const { AJUDA_PESO, COLUNAS_MODELO, COLUNAS_JOGOS } = await import("./jogos-import-rules");
    expect(AJUDA_PESO).toBe(
      "O peso é calculado automaticamente pelo modelo da competição; informe a coluna peso só para forçar um valor.",
    );
    expect(COLUNAS_MODELO).not.toContain("peso");
    expect(COLUNAS_JOGOS).toContain("peso");
  });

  test("prévia mostra automático sem peso e o valor quando informado", async () => {
    const { rotuloPesoPrevia } = await import("./jogos-import-rules");
    expect(rotuloPesoPrevia("")).toBe("automático");
    expect(rotuloPesoPrevia("  ")).toBe("automático");
    expect(rotuloPesoPrevia("3")).toBe("3");
  });

  test("linha sem peso não manda a chave peso; com peso manda o valor", () => {
    expect("peso" in validarJogos([linha()], fases)[0].jogo).toBe(false);
    expect(validarJogos([linha({ peso: "3" })], fases)[0].jogo.peso).toBe(3);
  });
});
