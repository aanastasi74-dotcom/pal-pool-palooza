import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { mensagemErroCiclo } from "@/lib/queries/ciclo-vida-rules";

type RetornoRpc = { ok?: boolean; erro?: string };

const conferir = (data: unknown, fallback: string) => {
  const r = (data ?? {}) as RetornoRpc;
  if (!r.ok) throw new Error(mensagemErroCiclo(r.erro, fallback));
};

function invalidarCompeticao(qc: QueryClient, slug: string) {
  void qc.invalidateQueries({ queryKey: ["admin-competicao-status", slug] });
  void qc.invalidateQueries({ queryKey: ["admin-regulamento", slug] });
  void qc.invalidateQueries({ queryKey: ["competicoes"] });
  void qc.invalidateQueries({ queryKey: ["competicao"] });
  void qc.invalidateQueries({ queryKey: ["manifestacao-total"] });
}

export function useMudarStatusCompeticao(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (novoStatus: string) => {
      const { data, error } = await supabase.rpc("mudar_status_competicao", { p_slug: slug, p_novo_status: novoStatus });
      if (error) throw new Error(error.message);
      conferir(data, "Não foi possível mudar o status");
    },
    onSettled: () => invalidarCompeticao(qc, slug),
  });
}

export function useRegulamento(slug: string) {
  return useQuery({
    queryKey: ["admin-regulamento", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("competicoes")
        .select("regulamento_md, regulamento_congelado_em")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useSalvarRegulamento(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (texto: string) => {
      const { data, error } = await supabase
        .from("competicoes")
        .update({ regulamento_md: texto })
        .eq("slug", slug)
        .is("regulamento_congelado_em", null)
        .select("id");
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("O regulamento não foi salvo — confira sua permissão ou se ele já foi congelado");
    },
    onSettled: () => invalidarCompeticao(qc, slug),
  });
}

export function useCongelarRegulamento(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("congelar_regulamento", { p_slug: slug });
      if (error) throw new Error(error.message);
      conferir(data, "Não foi possível congelar o regulamento");
    },
    onSettled: () => invalidarCompeticao(qc, slug),
  });
}

export function useRegistrarErrata(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (texto: string) => {
      const { data, error } = await supabase.rpc("registrar_errata", { p_slug: slug, p_texto: texto });
      if (error) throw new Error(error.message);
      conferir(data, "Não foi possível registrar a errata");
    },
    onSettled: () => invalidarCompeticao(qc, slug),
  });
}
