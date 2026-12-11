import { describe, expect, test } from "bun:test";
import { derivarTop4Janelas, gerarTemplateRegulamento, linhasCanonicas, MAPA_FASE_TOP4, montarSettingsPontuacao, presetPontuacao, validarPontuacao } from "./wizard-pontuacao-rules";
import { faseTravaPadrao } from "./wizard-competicao-rules";

const copa = { score_rules: { exato: 12, resultado: 4, dif_gols: 2, gols_time: 1 }, peso_progressivo: { inicial: 1, final: 3 } };

describe("pontuação canônica", () => {
  test("5 linhas derivadas atrás do portão do resultado", () => {
    expect(linhasCanonicas(presetPontuacao(copa).score).map((l) => l.pontos)).toEqual([12, 6, 5, 4, 0]);
  });
  test("score_rules tem exatamente as 4 chaves aditivas", () => {
    const s = montarSettingsPontuacao(presetPontuacao(copa));
    expect(Object.keys(s.score_rules).sort()).toEqual(["dif_gols", "exato", "gols_time", "resultado"]);
  });
  test("peso_progressivo grava espelhos sincronizados", () => {
    const s = montarSettingsPontuacao({ ...presetPontuacao(copa), pesoInicial: 2, pesoFinal: 5 });
    expect(s.peso_progressivo).toEqual({ inicial: 2, final: 5, peso_final: 5, incremento_dia: 1, incremento_por_dia: 1 });
  });
  test("final menor que inicial é recusado", () => {
    expect(validarPontuacao({ ...presetPontuacao(copa), pesoInicial: 3, pesoFinal: 2 })).toContain("peso final");
  });
});

describe("top4_windows", () => {
  test("cascata nas quartas deriva trava, janelas e regulamento sem oitavas", () => {
    const fases = ["grupos", "quartas", "semi", "terceiro_lugar", "final"];
    const trava = faseTravaPadrao(fases);
    expect(trava).toBe("quartas");
    const janelas = derivarTop4Janelas(fases, trava);
    expect(janelas.map((j) => j.fase)).toEqual(["antes_copa", "grupos", "quartas", "semis", "final"]);
    expect(janelas.map((j) => j.bloqueada)).toEqual([false, false, true, true, true]);
    const texto = gerarTemplateRegulamento({ nome: "Teste", pontuacao: { ...presetPontuacao(copa), top4Trava: trava, top4Janelas: janelas }, precoQuota: "50", limiteQuotas: "", fases });
    expect(texto).toContain("Grupos → Quartas → Semi → Final (+ decisão de 3º lugar)");
    expect(texto).toContain("**Quartas em diante:** travado");
    expect(texto).not.toContain("Oitavas");
  });
  test("shape da Copa com max_pontos derivado do teto", () => {
    const s = montarSettingsPontuacao(presetPontuacao(copa));
    expect(Object.keys(s.top4_windows[0]).sort()).toEqual(["bloqueada", "eficacia", "fase", "label", "max_pontos"]);
    expect(s.top4_windows.slice(0, 4).map((j) => j.max_pontos)).toEqual([4000, 2000, 1000, 0]);
  });
  test("desligado não grava top4", () => {
    expect("top4_windows" in montarSettingsPontuacao({ ...presetPontuacao(copa), top4Ligado: false })).toBe(false);
  });
  test("mapa de nomes legados é exato", () => {
    expect(MAPA_FASE_TOP4).toEqual({ grupos: "grupos", round_of_64: "round_64", round_of_32: "round_32", oitavas: "oitavas", quartas: "quartas", semi: "semis", final: "final" });
  });
  test("feminina deriva antes_copa, grupos e trava nas oitavas", () => {
    const janelas = derivarTop4Janelas(["grupos", "oitavas", "quartas", "semi", "terceiro_lugar", "final"], "oitavas");
    expect(janelas).toEqual([
      { fase: "antes_copa", label: "Antes da Copa", eficacia: 100, bloqueada: false },
      { fase: "grupos", label: "Grupos", eficacia: 50, bloqueada: false },
      { fase: "oitavas", label: "Oitavas", eficacia: 0, bloqueada: true },
      { fase: "quartas", label: "Quartas", eficacia: 0, bloqueada: true },
      { fase: "semis", label: "Semi", eficacia: 0, bloqueada: true },
      { fase: "final", label: "Final", eficacia: 0, bloqueada: true },
    ]);
    expect(janelas.some((janela) => janela.fase === "terceiro_lugar")).toBe(false);
  });
  test("round_of_64 e round_of_32 usam os nomes legados antes da trava", () => {
    const janelas = derivarTop4Janelas(["grupos", "round_of_64", "round_of_32", "oitavas"], "oitavas");
    expect(janelas.map((janela) => janela.fase)).toEqual(["antes_copa", "grupos", "round_64", "round_32", "oitavas"]);
    expect(janelas.map((janela) => janela.eficacia)).toEqual([100, 50, 25, 13, 0]);
  });
  test("regulamento mostra chaveamento e uma única linha pós-trava", () => {
    const pontuacao = { ...presetPontuacao(copa), top4Trava: "oitavas", top4Janelas: derivarTop4Janelas(["grupos", "oitavas", "quartas", "semi", "final"], "oitavas") };
    const texto = gerarTemplateRegulamento({ nome: "Feminina", pontuacao, precoQuota: "50", limiteQuotas: "", fases: ["grupos", "oitavas", "quartas", "semi", "final"] });
    expect(texto).toContain("Grupos → Oitavas → Quartas → Semi → Final");
    expect(texto).toContain("**Oitavas em diante:** travado");
    expect(texto).not.toContain("**Quartas:** travado");
  });
});
