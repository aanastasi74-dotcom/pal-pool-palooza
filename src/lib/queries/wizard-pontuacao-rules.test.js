import { describe, expect, test } from "bun:test";
import { linhasCanonicas, montarSettingsPontuacao, presetPontuacao, validarPontuacao } from "./wizard-pontuacao-rules";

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
  test("shape da Copa com max_pontos derivado do teto", () => {
    const s = montarSettingsPontuacao(presetPontuacao(copa));
    expect(Object.keys(s.top4_windows[0]).sort()).toEqual(["bloqueada", "eficacia", "fase", "label", "max_pontos"]);
    expect(s.top4_windows.slice(0, 4).map((j) => j.max_pontos)).toEqual([4000, 2000, 1000, 0]);
  });
  test("desligado não grava top4", () => {
    expect("top4_windows" in montarSettingsPontuacao({ ...presetPontuacao(copa), top4Ligado: false })).toBe(false);
  });
});
