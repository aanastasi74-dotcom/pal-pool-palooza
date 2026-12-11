import { describe, expect, test } from "bun:test";
import { fasesMataMata, gerarSlug, montarFasesCompeticao, montarPayloadWizard, resumoChaveamento, validarEtapaWizard, wizardFormInicial } from "./wizard-competicao-rules";

const formato = [{
  codigo: "copa_mundo",
  nome: "Copa do Mundo",
  disponivel: true,
  config: {
    fases: ["grupos", "round_of_64", "round_of_32", "oitavas", "quartas", "semi", "terceiro_lugar", "final"],
    fases_opcionais: ["round_of_64", "round_of_32", "oitavas", "quartas", "semi", "terceiro_lugar"],
  },
}];
const scoreRules = { exato: 12, resultado: 4, gols_time: 1, dif_gols: 2 };
const formValido = {
  ...wizardFormInicial,
  nome: "Copa Feminina 2027",
  nomeCurto: "Feminina 2027",
  slug: "feminina2027",
  formato: "copa_mundo",
  fases: ["grupos", "oitavas", "quartas", "semi", "final"],
  precoQuota: "50",
};

describe("wizard identity", () => {
  test("slug uses lowercase letters, numbers and underscores without hyphens", () => {
    expect(gerarSlug("Copa Feminina 2027")).toBe("copa_feminina_2027");
    expect(validarEtapaWizard(0, { ...formValido, slug: "feminina-2027" }, formato, scoreRules)).toContain("sem hífen");
    expect(validarEtapaWizard(0, formValido, formato, scoreRules)).toBeNull();
  });
  test("unavailable formats cannot advance", () => {
    expect(validarEtapaWizard(0, formValido, [{ ...formato[0], disponivel: false }], scoreRules)).toContain("formato disponível");
  });
});

describe("wizard financial rules", () => {
  test("quota price must be greater than zero", () => {
    expect(validarEtapaWizard(2, { ...formValido, precoQuota: "0" }, formato, scoreRules)).toContain("maior que zero");
    expect(validarEtapaWizard(2, { ...formValido, precoQuota: "50" }, formato, scoreRules)).toBeNull();
  });
  test("no admin fee saves zero", () => {
    const payload = montarPayloadWizard({ ...formValido, taxaAdminTipo: "nenhuma", taxaAdminValor: "" }, scoreRules);
    expect(payload.competicao.taxa_admin_valor).toBe(0);
  });
});

describe("wizard settings payload", () => {
  test("score rules are included exactly as loaded", () => {
    const payload = montarPayloadWizard(formValido, scoreRules);
    expect(payload.settings.score_rules).toEqual(scoreRules);
    expect(payload.settings.score_rules).toBe(scoreRules);
    expect(payload.settings.permite_promotor).toBe(false);
    expect(Object.hasOwn(payload.settings, "promotor_incentivo")).toBe(false);
  });
  test("unlimited promoter incentive omits teto", () => {
    const payload = montarPayloadWizard({
      ...formValido,
      permitePromotores: true,
      incentivoTipo: "comissao",
      incentivoValor: "10",
      semTeto: true,
      incentivoTeto: "0",
      limiteConvites: "30",
    }, scoreRules);
    const incentivo = payload.settings.promotor_incentivo;
    expect(Object.hasOwn(incentivo, "teto")).toBe(false);
    expect(incentivo).toEqual({ tipo: "comissao", valor: 10 });
    expect(payload.settings.promotor_limite_convites).toBe(30);
  });
  test("a zero cap remains present", () => {
    const payload = montarPayloadWizard({ ...formValido, permitePromotores: true, semTeto: false, incentivoTeto: "0" }, scoreRules);
    expect(payload.settings.promotor_incentivo.teto).toBe(0);
  });
  test("promoter incentive has exactly tipo, valor and optional teto", () => {
    const payload = montarPayloadWizard({
      ...formValido,
      permitePromotores: true,
      incentivoTipo: "comissao",
      incentivoValor: "5",
      incentivoTeto: "10",
      semTeto: false,
    }, scoreRules);
    const incentivo = payload.settings.promotor_incentivo;
    expect(incentivo).toEqual({ tipo: "comissao", valor: 5, teto: 10 });
    expect(Object.keys(incentivo).sort()).toEqual(["teto", "tipo", "valor"]);
  });
});

describe("fases por competição", () => {
  test("default oitavas inclui a cascata, grupos e final", () => {
    const fases = montarFasesCompeticao(formato[0]);
    expect(fases).toEqual(["grupos", "oitavas", "quartas", "semi", "final"]);
    expect(montarPayloadWizard(formValido, scoreRules).settings.fases).toEqual(fases);
  });
  test("terceiro lugar entra na posição do catálogo", () => {
    const fases = montarFasesCompeticao(formato[0], "round_of_64", true);
    expect(fases).toEqual(formato[0].config.fases);
    expect(montarPayloadWizard({ ...formValido, fases }, scoreRules).settings.fases).toEqual(formato[0].config.fases);
  });
  test("validação recusa buracos e ordem não canônica", () => {
    expect(validarEtapaWizard(1, { ...formValido, fases: ["grupos", "oitavas", "semi", "final"] }, formato, scoreRules)).toContain("Revise as fases");
    expect(validarEtapaWizard(1, { ...formValido, fases: ["oitavas", "grupos", "quartas", "semi", "final"] }, formato, scoreRules)).toContain("Revise as fases");
  });
  test("semifinal gera somente grupos, semi e final", () => {
    expect(montarFasesCompeticao(formato[0], "semi")).toEqual(["grupos", "semi", "final"]);
  });
  test("quartas com terceiro lugar preserva sua posição", () => {
    expect(montarFasesCompeticao(formato[0], "quartas", true)).toEqual(["grupos", "quartas", "semi", "terceiro_lugar", "final"]);
  });
  test("todas as escolhas geram cascatas sem buracos", () => {
    const mataMata = ["round_of_64", "round_of_32", "oitavas", "quartas", "semi"];
    expect(fasesMataMata(formato[0])).toEqual(mataMata);
    for (const [indice, fase] of mataMata.entries()) {
      const fases = montarFasesCompeticao(formato[0], fase);
      expect(fases).toEqual(["grupos", ...mataMata.slice(indice), "final"]);
      expect(validarEtapaWizard(1, { ...formValido, fases }, formato, scoreRules)).toBeNull();
      expect(montarPayloadWizard({ ...formValido, fases }, scoreRules).settings.fases).toEqual(fases);
    }
  });
  test("prévia separa a decisão de terceiro lugar", () => {
    expect(resumoChaveamento(["grupos", "oitavas", "quartas", "semi", "terceiro_lugar", "final"])).toBe("Grupos → Oitavas → Quartas → Semi → Final (+ decisão de 3º lugar)");
  });
});

describe("wizard fixes S4.3", () => {
  test("payload slug is the typed slug value", () => {
    const payload = montarPayloadWizard({ ...formValido, slug: "testegate_2027" }, scoreRules);
    expect(payload.competicao.slug).toBe("testegate_2027");
  });
  test("hyphen or uppercase slug shows the inline message", () => {
    expect(validarEtapaWizard(0, { ...formValido, slug: "Fem-2027" }, formato, scoreRules)).toBe("Use só letras minúsculas, números e _ — sem hífen, espaço ou acento");
  });
  test("teaser_no_lobby defaults to false and follows the toggle", () => {
    expect(montarPayloadWizard(formValido, scoreRules).settings.teaser_no_lobby).toBe(false);
    expect(montarPayloadWizard({ ...formValido, teaserNoLobby: true }, scoreRules).settings.teaser_no_lobby).toBe(true);
  });
});
