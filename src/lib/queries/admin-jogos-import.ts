import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { JogoImportavel } from "@/lib/queries/jogos-import-rules";

export type JogoCarregado = {
  id: string;
  numero_jogo: number | null;
  fase: string;
  data_jogo: string;
  casa: string;
  fora: string;
  estadio: string | null;
  cidade: string | null;
  hora_definida: boolean;
  status: string;
};

export type ResultadoImportacao = {
  inseridos: number;
  removidos: number;
  /** Jogos sem peso no arquivo, calculados pela regra da competição. */
  pesosCalculados: number;
  erros: { numero_jogo: string | null; erro: string }[];
};

const ERROS: Record<string, string> = {
  sem_permissao: "Você não tem permissão para carregar jogos",
  competicao_nao_encontrada: "Competição não encontrada",
  status_nao_importavel: "A carga de jogos fecha quando a competição começa",
  jogos_vazio: "Nenhum jogo válido para enviar",
};

const soTextos = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((f): f is string => typeof f === "string") : [];

/** Fases da competição: setting `fases`; sem ele, o catálogo do formato (igual à RPC). */
export function useFasesCompeticao(slug: string) {
  return useQuery({
    queryKey: ["admin-competicao-fases", slug],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("setting_da_competicao", { p_slug: slug, p_key: "fases" });
      if (error) throw error;
      const doSetting = soTextos(data);
      if (doSetting.length) return doSetting;
      const { data: comp, error: e1 } = await supabase.from("competicoes").select("formato").eq("slug", slug).maybeSingle();
      if (e1) throw e1;
      if (!comp) return [];
      const { data: fmt, error: e2 } = await supabase.from("formatos").select("config").eq("codigo", comp.formato).maybeSingle();
      if (e2) throw e2;
      const config = fmt?.config;
      const fases = config && typeof config === "object" && !Array.isArray(config) ? config["fases"] : null;
      return soTextos(fases);
    },
  });
}

export function useJogosCompeticao(slug: string, competicaoId: string | undefined) {
  return useQuery({
    queryKey: ["matches", "competicao", slug],
    enabled: !!competicaoId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("matches")
        .select("id, numero_jogo, fase, data_jogo, casa, fora, estadio, cidade, hora_definida, status")
        .eq("competicao_id", competicaoId ?? "")
        .order("numero_jogo", { ascending: true, nullsFirst: false })
        .order("data_jogo", { ascending: true });
      if (error) throw error;
      return (data ?? []) as JogoCarregado[];
    },
  });
}

export function useImportarJogos(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { jogos: JogoImportavel[]; substituir: boolean }): Promise<ResultadoImportacao> => {
      const { data, error } = await supabase.rpc("importar_jogos", {
        p_slug: slug,
        p_jogos: v.jogos,
        p_substituir: v.substituir,
      });
      if (error) throw new Error(error.message);
      const r = (data ?? {}) as {
        ok?: boolean;
        erro?: string;
        inseridos?: number;
        removidos?: number;
        pesos_calculados?: number | null;
        erros?: { numero_jogo?: string | number | null; erro?: string }[];
      };
      if (!r.ok) throw new Error(ERROS[r.erro ?? ""] ?? r.erro ?? "Não foi possível carregar os jogos");
      return {
        inseridos: Number(r.inseridos ?? 0),
        removidos: Number(r.removidos ?? 0),
        pesosCalculados: Number(r.pesos_calculados ?? 0),
        erros: (r.erros ?? []).map((e) => ({
          numero_jogo: e.numero_jogo == null ? null : String(e.numero_jogo),
          erro: e.erro ?? "erro desconhecido",
        })),
      };
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["matches"] }),
  });
}

export type EdicaoJogo = {
  data_jogo: string;
  casa: string;
  fora: string;
  estadio: string | null;
  cidade: string | null;
  hora_definida: boolean;
};

export function useEditarJogo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id: string; campos: EdicaoJogo }) => {
      const { data, error } = await supabase.from("matches").update(v.campos).eq("id", v.id).select("id");
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("O jogo não foi alterado — confira sua permissão");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["matches"] }),
  });
}
