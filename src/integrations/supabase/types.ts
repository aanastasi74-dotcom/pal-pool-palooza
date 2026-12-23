export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          acao: string
          ator_id: string | null
          ator_nome: string | null
          created_at: string | null
          entidade: string
          entidade_id: string | null
          id: string
          payload: Json | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          ator_id?: string | null
          ator_nome?: string | null
          created_at?: string | null
          entidade: string
          entidade_id?: string | null
          id?: string
          payload?: Json | null
        }
        Update: {
          acao?: string
          ator_id?: string | null
          ator_nome?: string | null
          created_at?: string | null
          entidade?: string
          entidade_id?: string | null
          id?: string
          payload?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_ator_id_fkey"
            columns: ["ator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      boletins: {
        Row: {
          competicao_id: string
          created_at: string
          data_referencia: string
          enviado_em: string | null
          id: string
          modelo_usado: string | null
          publicado_em: string | null
          publicado_md: string | null
          publicado_por: string | null
          rascunho_md: string | null
          status: string
          tipo: string
          titulo_customizado: string | null
          tokens_input: number | null
          tokens_output: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          competicao_id?: string
          created_at?: string
          data_referencia: string
          enviado_em?: string | null
          id?: string
          modelo_usado?: string | null
          publicado_em?: string | null
          publicado_md?: string | null
          publicado_por?: string | null
          rascunho_md?: string | null
          status?: string
          tipo?: string
          titulo_customizado?: string | null
          tokens_input?: number | null
          tokens_output?: number | null
          updated_at?: string
        }
        Update: {
          competicao_id?: string
          created_at?: string
          data_referencia?: string
          enviado_em?: string | null
          id?: string
          modelo_usado?: string | null
          publicado_em?: string | null
          publicado_md?: string | null
          publicado_por?: string | null
          rascunho_md?: string | null
          status?: string
          tipo?: string
          titulo_customizado?: string | null
          tokens_input?: number | null
          tokens_output?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "boletins_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "boletins_publicado_por_fkey"
            columns: ["publicado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      caixa_movimentos: {
        Row: {
          categoria: string
          competicao_id: string
          criado_em: string
          criado_por: string | null
          descricao: string
          id: string
          referencia: Json | null
          tipo: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria: string
          competicao_id: string
          criado_em?: string
          criado_por?: string | null
          descricao: string
          id?: string
          referencia?: Json | null
          tipo: string
          valor: number
        }
        Update: {
          categoria?: string
          competicao_id?: string
          criado_em?: string
          criado_por?: string | null
          descricao?: string
          id?: string
          referencia?: Json | null
          tipo?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "caixa_movimentos_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "caixa_movimentos_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      competicao_papeis: {
        Row: {
          competicao_id: string
          config: NonNullable<Json>
          criado_em: string
          criado_por: string | null
          papel: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          competicao_id: string
          config?: NonNullable<Json>
          criado_em?: string
          criado_por?: string | null
          papel: string
          user_id: string
        }
        Update: {
          competicao_id?: string
          config?: NonNullable<Json>
          criado_em?: string
          criado_por?: string | null
          papel?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competicao_papeis_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competicao_papeis_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competicao_papeis_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      competicao_settings: {
        Row: {
          competicao_id: string
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          competicao_id: string
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          competicao_id?: string
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "competicao_settings_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      competicoes: {
        Row: {
          api_league_id: number | null
          api_provider: string | null
          api_season: number | null
          created_at: string
          fim: string | null
          formato: string
          id: string
          inicio: string | null
          inscricoes_ate: string | null
          limite_quotas_pereba: number | null
          nome: string
          nome_curto: string
          pesquisa_prazo: string | null
          preco_quota: number | null
          quorum_quotas: number | null
          regulamento_congelado_em: string | null
          regulamento_md: string | null
          slug: string
          status: string
          taxa_admin_tipo: string
          taxa_admin_valor: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_league_id?: number | null
          api_provider?: string | null
          api_season?: number | null
          created_at?: string
          fim?: string | null
          formato: string
          id?: string
          inicio?: string | null
          inscricoes_ate?: string | null
          limite_quotas_pereba?: number | null
          nome: string
          nome_curto: string
          pesquisa_prazo?: string | null
          preco_quota?: number | null
          quorum_quotas?: number | null
          regulamento_congelado_em?: string | null
          regulamento_md?: string | null
          slug: string
          status?: string
          taxa_admin_tipo?: string
          taxa_admin_valor?: number
          updated_at?: string
        }
        Update: {
          api_league_id?: number | null
          api_provider?: string | null
          api_season?: number | null
          created_at?: string
          fim?: string | null
          formato?: string
          id?: string
          inicio?: string | null
          inscricoes_ate?: string | null
          limite_quotas_pereba?: number | null
          nome?: string
          nome_curto?: string
          pesquisa_prazo?: string | null
          preco_quota?: number | null
          quorum_quotas?: number | null
          regulamento_congelado_em?: string | null
          regulamento_md?: string | null
          slug?: string
          status?: string
          taxa_admin_tipo?: string
          taxa_admin_valor?: number
          updated_at?: string
        }
        Relationships: []
      }
      faixas_premiacao: {
        Row: {
          created_at: string | null
          devolucao_pos_ate: number | null
          devolucao_pos_de: number | null
          devolucao_qts: number
          id: number
          nome: string
          pct_1: number
          pct_2: number
          pct_3: number
          pct_4: number
          pct_5: number
          pct_6_10_cada: number
          pct_lant: number
          quotas_max: number | null
          quotas_min: number
          rotulo_faixa: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          devolucao_pos_ate?: number | null
          devolucao_pos_de?: number | null
          devolucao_qts?: number
          id: number
          nome: string
          pct_1: number
          pct_2: number
          pct_3: number
          pct_4?: number
          pct_5?: number
          pct_6_10_cada?: number
          pct_lant?: number
          quotas_max?: number | null
          quotas_min: number
          rotulo_faixa: string
        }
        Update: {
          created_at?: string | null
          devolucao_pos_ate?: number | null
          devolucao_pos_de?: number | null
          devolucao_qts?: number
          id?: number
          nome?: string
          pct_1?: number
          pct_2?: number
          pct_3?: number
          pct_4?: number
          pct_5?: number
          pct_6_10_cada?: number
          pct_lant?: number
          quotas_max?: number | null
          quotas_min?: number
          rotulo_faixa?: string
        }
        Relationships: []
      }
      fifa_ranking: {
        Row: {
          atualizado_em: string
          created_at: string
          fonte: string | null
          pontos: number | null
          posicao: number
          team_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          created_at?: string
          fonte?: string | null
          pontos?: number | null
          posicao: number
          team_id: string
        }
        Update: {
          atualizado_em?: string
          created_at?: string
          fonte?: string | null
          pontos?: number | null
          posicao?: number
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fifa_ranking_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: true
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      formatos: {
        Row: {
          codigo: string
          config: NonNullable<Json>
          criado_em: string
          disponivel: boolean
          nome: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          config?: NonNullable<Json>
          criado_em?: string
          disponivel?: boolean
          nome: string
        }
        Update: {
          codigo?: string
          config?: NonNullable<Json>
          criado_em?: string
          disponivel?: boolean
          nome?: string
        }
        Relationships: []
      }
      frases_do_dia: {
        Row: {
          competicao_id: string
          created_at: string
          data: string
          frases: string[]
          gerado_em: string
          id: string
          modelo_usado: string | null
          tokens_input: number | null
          tokens_output: number | null
        }
        ComputedFields: never
        Insert: {
          competicao_id: string
          created_at?: string
          data: string
          frases: string[]
          gerado_em?: string
          id?: string
          modelo_usado?: string | null
          tokens_input?: number | null
          tokens_output?: number | null
        }
        Update: {
          competicao_id?: string
          created_at?: string
          data?: string
          frases?: string[]
          gerado_em?: string
          id?: string
          modelo_usado?: string | null
          tokens_input?: number | null
          tokens_output?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "frases_do_dia_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      historico_ranking_diario: {
        Row: {
          competicao_id: string
          criado_em: string
          data_snapshot: string
          id: string
          pontos: number
          posicao: number
          quota_id: string
          total_quotas_ativas: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          competicao_id: string
          criado_em?: string
          data_snapshot: string
          id?: string
          pontos: number
          posicao: number
          quota_id: string
          total_quotas_ativas: number
          user_id?: string | null
        }
        Update: {
          competicao_id?: string
          criado_em?: string
          data_snapshot?: string
          id?: string
          pontos?: number
          posicao?: number
          quota_id?: string
          total_quotas_ativas?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historico_ranking_diario_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_ranking_diario_quota_id_fkey"
            columns: ["quota_id"]
            isOneToOne: false
            referencedRelation: "quotas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_ranking_diario_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      indicacoes: {
        Row: {
          competicao_id: string
          convertido_em: string | null
          criado_em: string
          email_indicado: string
          id: string
          promotor_id: string
          status: string
          user_id_indicado: string | null
        }
        ComputedFields: never
        Insert: {
          competicao_id: string
          convertido_em?: string | null
          criado_em?: string
          email_indicado: string
          id?: string
          promotor_id: string
          status?: string
          user_id_indicado?: string | null
        }
        Update: {
          competicao_id?: string
          convertido_em?: string | null
          criado_em?: string
          email_indicado?: string
          id?: string
          promotor_id?: string
          status?: string
          user_id_indicado?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "indicacoes_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicacoes_promotor_id_fkey"
            columns: ["promotor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicacoes_user_id_indicado_fkey"
            columns: ["user_id_indicado"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invites: {
        Row: {
          criado_por: string | null
          email: string
          enviado_em: string | null
          expira_em: string
          id: string
          mensagem: string | null
          nome: string
          status: string
          token: string
          usado_em: string | null
        }
        ComputedFields: never
        Insert: {
          criado_por?: string | null
          email: string
          enviado_em?: string | null
          expira_em?: string
          id?: string
          mensagem?: string | null
          nome: string
          status?: string
          token?: string
          usado_em?: string | null
        }
        Update: {
          criado_por?: string | null
          email?: string
          enviado_em?: string | null
          expira_em?: string
          id?: string
          mensagem?: string | null
          nome?: string
          status?: string
          token?: string
          usado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invites_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lembretes_enviados: {
        Row: {
          data_referencia: string
          enviado_em: string | null
          erro: string | null
          id: string
          profile_id: string | null
          status: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          data_referencia: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          profile_id?: string | null
          status?: string | null
          tipo: string
        }
        Update: {
          data_referencia?: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          profile_id?: string | null
          status?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "lembretes_enviados_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lotes_compra: {
        Row: {
          competicao_id: string
          comprovante_url: string | null
          criado_em: string
          decidido_em: string | null
          id: string
          motivo_rejeicao: string | null
          quantidade_pedida: number
          status: string
          tentativas_comprovante: number
          user_id: string
          valor_esperado: number
        }
        ComputedFields: never
        Insert: {
          competicao_id: string
          comprovante_url?: string | null
          criado_em?: string
          decidido_em?: string | null
          id?: string
          motivo_rejeicao?: string | null
          quantidade_pedida: number
          status?: string
          tentativas_comprovante?: number
          user_id: string
          valor_esperado: number
        }
        Update: {
          competicao_id?: string
          comprovante_url?: string | null
          criado_em?: string
          decidido_em?: string | null
          id?: string
          motivo_rejeicao?: string | null
          quantidade_pedida?: number
          status?: string
          tentativas_comprovante?: number
          user_id?: string
          valor_esperado?: number
        }
        Relationships: [
          {
            foreignKeyName: "lotes_compra_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      manifestacoes: {
        Row: {
          atualizado_em: string
          competicao_id: string
          criado_em: string
          origem: string
          quotas: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          competicao_id: string
          criado_em?: string
          origem?: string
          quotas: number
          user_id: string
        }
        Update: {
          atualizado_em?: string
          competicao_id?: string
          criado_em?: string
          origem?: string
          quotas?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "manifestacoes_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manifestacoes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          alocacao_admin_override: boolean
          alocacao_provisoria: boolean
          away_origem: string | null
          casa: string
          cidade: string | null
          competicao_id: string
          created_at: string | null
          data_jogo: string
          escalacoes: Json | null
          estadio: string | null
          estatisticas: Json | null
          eventos: Json | null
          fase: string
          fora: string
          home_origem: string | null
          hora_definida: boolean
          id: string
          minuto_atual: number | null
          minuto_extra: number | null
          numero_jogo: number | null
          penaltis_casa: number | null
          penaltis_fora: number | null
          peso: number
          placar_casa: number | null
          placar_casa_prorrogacao: number | null
          placar_fora: number | null
          placar_fora_prorrogacao: number | null
          slot_casa: string | null
          slot_visitante: string | null
          stadium_id: string | null
          status: string
          status_api: string | null
          team_away_id: string | null
          team_home_id: string | null
          tentativas_encerramento: number
          travado_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alocacao_admin_override?: boolean
          alocacao_provisoria?: boolean
          away_origem?: string | null
          casa: string
          cidade?: string | null
          competicao_id: string
          created_at?: string | null
          data_jogo: string
          escalacoes?: Json | null
          estadio?: string | null
          estatisticas?: Json | null
          eventos?: Json | null
          fase: string
          fora: string
          home_origem?: string | null
          hora_definida?: boolean
          id?: string
          minuto_atual?: number | null
          minuto_extra?: number | null
          numero_jogo?: number | null
          penaltis_casa?: number | null
          penaltis_fora?: number | null
          peso?: number
          placar_casa?: number | null
          placar_casa_prorrogacao?: number | null
          placar_fora?: number | null
          placar_fora_prorrogacao?: number | null
          slot_casa?: string | null
          slot_visitante?: string | null
          stadium_id?: string | null
          status?: string
          status_api?: string | null
          team_away_id?: string | null
          team_home_id?: string | null
          tentativas_encerramento?: number
          travado_em?: string | null
          updated_at?: string
        }
        Update: {
          alocacao_admin_override?: boolean
          alocacao_provisoria?: boolean
          away_origem?: string | null
          casa?: string
          cidade?: string | null
          competicao_id?: string
          created_at?: string | null
          data_jogo?: string
          escalacoes?: Json | null
          estadio?: string | null
          estatisticas?: Json | null
          eventos?: Json | null
          fase?: string
          fora?: string
          home_origem?: string | null
          hora_definida?: boolean
          id?: string
          minuto_atual?: number | null
          minuto_extra?: number | null
          numero_jogo?: number | null
          penaltis_casa?: number | null
          penaltis_fora?: number | null
          peso?: number
          placar_casa?: number | null
          placar_casa_prorrogacao?: number | null
          placar_fora?: number | null
          placar_fora_prorrogacao?: number | null
          slot_casa?: string | null
          slot_visitante?: string | null
          stadium_id?: string | null
          status?: string
          status_api?: string | null
          team_away_id?: string | null
          team_home_id?: string | null
          tentativas_encerramento?: number
          travado_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_stadium_id_fkey"
            columns: ["stadium_id"]
            isOneToOne: false
            referencedRelation: "stadiums"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_team_away_id_fkey"
            columns: ["team_away_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_team_home_id_fkey"
            columns: ["team_home_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          competicao_id: string
          comprovante_path: string | null
          created_at: string | null
          id: string
          lote_id: string | null
          motivo_rejeicao: string | null
          quota_id: string | null
          status: string
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          competicao_id: string
          comprovante_path?: string | null
          created_at?: string | null
          id?: string
          lote_id?: string | null
          motivo_rejeicao?: string | null
          quota_id?: string | null
          status?: string
          user_id: string
          valor: number
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          competicao_id?: string
          comprovante_path?: string | null
          created_at?: string | null
          id?: string
          lote_id?: string | null
          motivo_rejeicao?: string | null
          quota_id?: string | null
          status?: string
          user_id?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "payments_aprovado_por_fkey"
            columns: ["aprovado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes_compra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_quota_id_fkey"
            columns: ["quota_id"]
            isOneToOne: false
            referencedRelation: "quotas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis_personalidade: {
        Row: {
          atualizado_em: string
          atualizado_por: string | null
          descricao: string | null
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por?: string | null
          descricao?: string | null
          profile_id: string
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string | null
          descricao?: string | null
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfis_personalidade_atualizado_por_fkey"
            columns: ["atualizado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfis_personalidade_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pesquisa_participacao: {
        Row: {
          concluida_em: string | null
          id: string
          identificou_se: boolean
          iniciada_em: string
          lembrar_depois_em: string | null
          pesquisa_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          concluida_em?: string | null
          id?: string
          identificou_se?: boolean
          iniciada_em?: string
          lembrar_depois_em?: string | null
          pesquisa_id: string
          status?: string
          user_id: string
        }
        Update: {
          concluida_em?: string | null
          id?: string
          identificou_se?: boolean
          iniciada_em?: string
          lembrar_depois_em?: string | null
          pesquisa_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pesquisa_participacao_pesquisa_id_fkey"
            columns: ["pesquisa_id"]
            isOneToOne: false
            referencedRelation: "pesquisas"
            referencedColumns: ["id"]
          },
        ]
      }
      pesquisa_perguntas: {
        Row: {
          descricao: string | null
          id: string
          obrigatoria: boolean
          opcoes: Json | null
          ordem: number
          permite_outros: boolean
          pesquisa_id: string
          texto: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          descricao?: string | null
          id?: string
          obrigatoria?: boolean
          opcoes?: Json | null
          ordem: number
          permite_outros?: boolean
          pesquisa_id: string
          texto: string
          tipo: string
        }
        Update: {
          descricao?: string | null
          id?: string
          obrigatoria?: boolean
          opcoes?: Json | null
          ordem?: number
          permite_outros?: boolean
          pesquisa_id?: string
          texto?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "pesquisa_perguntas_pesquisa_id_fkey"
            columns: ["pesquisa_id"]
            isOneToOne: false
            referencedRelation: "pesquisas"
            referencedColumns: ["id"]
          },
        ]
      }
      pesquisa_respostas: {
        Row: {
          id: string
          participacao_id: string
          pergunta_id: string
          pesquisa_id: string
          respondido_em: string
          resposta: NonNullable<Json>
          resposta_texto_outros: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          participacao_id: string
          pergunta_id: string
          pesquisa_id: string
          respondido_em?: string
          resposta: NonNullable<Json>
          resposta_texto_outros?: string | null
        }
        Update: {
          id?: string
          participacao_id?: string
          pergunta_id?: string
          pesquisa_id?: string
          respondido_em?: string
          resposta?: NonNullable<Json>
          resposta_texto_outros?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pesquisa_respostas_participacao_id_fkey"
            columns: ["participacao_id"]
            isOneToOne: false
            referencedRelation: "pesquisa_participacao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pesquisa_respostas_pergunta_id_fkey"
            columns: ["pergunta_id"]
            isOneToOne: false
            referencedRelation: "pesquisa_perguntas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pesquisa_respostas_pesquisa_id_fkey"
            columns: ["pesquisa_id"]
            isOneToOne: false
            referencedRelation: "pesquisas"
            referencedColumns: ["id"]
          },
        ]
      }
      pesquisas: {
        Row: {
          abre_em: string
          ativa: boolean
          competicao_id: string
          criada_em: string
          descricao: string | null
          encerra_em: string
          id: string
          permite_identificar: boolean
          slug: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          abre_em?: string
          ativa?: boolean
          competicao_id: string
          criada_em?: string
          descricao?: string | null
          encerra_em: string
          id?: string
          permite_identificar?: boolean
          slug: string
          titulo: string
        }
        Update: {
          abre_em?: string
          ativa?: boolean
          competicao_id?: string
          criada_em?: string
          descricao?: string | null
          encerra_em?: string
          id?: string
          permite_identificar?: boolean
          slug?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "pesquisas_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      predictions: {
        Row: {
          competicao_id: string
          created_at: string | null
          id: string
          match_id: string
          placar_casa: number | null
          placar_fora: number | null
          pontos_calculados: number | null
          quota_id: string
          submetido_em: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          competicao_id: string
          created_at?: string | null
          id?: string
          match_id: string
          placar_casa?: number | null
          placar_fora?: number | null
          pontos_calculados?: number | null
          quota_id: string
          submetido_em?: string | null
          updated_at?: string | null
        }
        Update: {
          competicao_id?: string
          created_at?: string | null
          id?: string
          match_id?: string
          placar_casa?: number | null
          placar_fora?: number | null
          pontos_calculados?: number | null
          quota_id?: string
          submetido_em?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "predictions_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "predictions_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "predictions_quota_id_fkey"
            columns: ["quota_id"]
            isOneToOne: false
            referencedRelation: "quotas"
            referencedColumns: ["id"]
          },
        ]
      }
      premiados: {
        Row: {
          apelido: string
          categoria: string
          competicao_id: string
          comprovante_path: string | null
          criado_em: string
          dados_bancarios_recebidos: boolean
          data_notificacao: string | null
          numero_quota: number
          pago_em: string | null
          posicao: number | null
          quota_id: string | null
          user_id: string | null
          valor_bonus_primeiro: number
          valor_bruto: number
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          apelido: string
          categoria: string
          competicao_id: string
          comprovante_path?: string | null
          criado_em?: string
          dados_bancarios_recebidos?: boolean
          data_notificacao?: string | null
          numero_quota: number
          pago_em?: string | null
          posicao?: number | null
          quota_id?: string | null
          user_id?: string | null
          valor_bonus_primeiro?: number
          valor_bruto: number
          valor_total: number
        }
        Update: {
          apelido?: string
          categoria?: string
          competicao_id?: string
          comprovante_path?: string | null
          criado_em?: string
          dados_bancarios_recebidos?: boolean
          data_notificacao?: string | null
          numero_quota?: number
          pago_em?: string | null
          posicao?: number | null
          quota_id?: string | null
          user_id?: string | null
          valor_bonus_primeiro?: number
          valor_bruto?: number
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "premiados_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "premiados_quota_id_fkey"
            columns: ["quota_id"]
            isOneToOne: false
            referencedRelation: "quotas"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          aceitou_regras_em: string | null
          apelido: string
          aprovacao_status: string
          ativo: boolean
          cor: string | null
          created_at: string | null
          email: string
          email_regras_enviado_em: string | null
          id: string
          indicado_por: string | null
          limite_quotas_custom: number | null
          nome: string
          notificacoes: Json | null
          recebe_lembretes_email: boolean
          role: string
          sigla: string | null
          ultimo_acesso: string | null
        }
        ComputedFields: never
        Insert: {
          aceitou_regras_em?: string | null
          apelido: string
          aprovacao_status?: string
          ativo?: boolean
          cor?: string | null
          created_at?: string | null
          email: string
          email_regras_enviado_em?: string | null
          id: string
          indicado_por?: string | null
          limite_quotas_custom?: number | null
          nome: string
          notificacoes?: Json | null
          recebe_lembretes_email?: boolean
          role?: string
          sigla?: string | null
          ultimo_acesso?: string | null
        }
        Update: {
          aceitou_regras_em?: string | null
          apelido?: string
          aprovacao_status?: string
          ativo?: boolean
          cor?: string | null
          created_at?: string | null
          email?: string
          email_regras_enviado_em?: string | null
          id?: string
          indicado_por?: string | null
          limite_quotas_custom?: number | null
          nome?: string
          notificacoes?: Json | null
          recebe_lembretes_email?: boolean
          role?: string
          sigla?: string | null
          ultimo_acesso?: string | null
        }
        Relationships: []
      }
      quotas: {
        Row: {
          apelido: string | null
          competicao_id: string
          created_at: string | null
          elegivel_lanterna: boolean | null
          id: string
          lote_id: string | null
          motivo_rejeicao: string | null
          numero: number | null
          paga_em: string | null
          palpites_possiveis: number | null
          palpites_validos: number | null
          pontos: number | null
          posicao: number | null
          posicao_anterior: number | null
          status: string
          tentativas_comprovante: number
          top4_potencial_inicial: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          apelido?: string | null
          competicao_id: string
          created_at?: string | null
          elegivel_lanterna?: boolean | null
          id?: string
          lote_id?: string | null
          motivo_rejeicao?: string | null
          numero?: number | null
          paga_em?: string | null
          palpites_possiveis?: number | null
          palpites_validos?: number | null
          pontos?: number | null
          posicao?: number | null
          posicao_anterior?: number | null
          status?: string
          tentativas_comprovante?: number
          top4_potencial_inicial?: number | null
          user_id: string
        }
        Update: {
          apelido?: string | null
          competicao_id?: string
          created_at?: string | null
          elegivel_lanterna?: boolean | null
          id?: string
          lote_id?: string | null
          motivo_rejeicao?: string | null
          numero?: number | null
          paga_em?: string | null
          palpites_possiveis?: number | null
          palpites_validos?: number | null
          pontos?: number | null
          posicao?: number | null
          posicao_anterior?: number | null
          status?: string
          tentativas_comprovante?: number
          top4_potencial_inicial?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotas_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotas_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes_compra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      r32_terceiros_combinations: {
        Row: {
          grupos_qualificados: string[] | null
          id: number
          vs_1a: string
          vs_1b: string
          vs_1d: string
          vs_1e: string
          vs_1g: string
          vs_1i: string
          vs_1k: string
          vs_1l: string
        }
        ComputedFields: never
        Insert: {
          grupos_qualificados?: string[] | null
          id: number
          vs_1a: string
          vs_1b: string
          vs_1d: string
          vs_1e: string
          vs_1g: string
          vs_1i: string
          vs_1k: string
          vs_1l: string
        }
        Update: {
          grupos_qualificados?: string[] | null
          id?: number
          vs_1a?: string
          vs_1b?: string
          vs_1d?: string
          vs_1e?: string
          vs_1g?: string
          vs_1i?: string
          vs_1k?: string
          vs_1l?: string
        }
        Relationships: []
      }
      ranking_final: {
        Row: {
          apelido: string
          competicao_id: string
          congelado_em: string
          elegivel_lanterna: boolean
          numero_quota: number
          pontos_finais: number
          posicao_oficial: number
          quota_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          apelido: string
          competicao_id: string
          congelado_em?: string
          elegivel_lanterna: boolean
          numero_quota: number
          pontos_finais: number
          posicao_oficial: number
          quota_id: string
          user_id?: string | null
        }
        Update: {
          apelido?: string
          competicao_id?: string
          congelado_em?: string
          elegivel_lanterna?: boolean
          numero_quota?: number
          pontos_finais?: number
          posicao_oficial?: number
          quota_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ranking_final_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ranking_final_quota_id_fkey"
            columns: ["quota_id"]
            isOneToOne: true
            referencedRelation: "quotas"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          autor_id: string | null
          autor_nome: string | null
          created_at: string | null
          descricao: string
          id: string
          severidade: string
          status: string
          url: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          autor_id?: string | null
          autor_nome?: string | null
          created_at?: string | null
          descricao: string
          id?: string
          severidade: string
          status?: string
          url?: string | null
          user_agent?: string | null
        }
        Update: {
          autor_id?: string | null
          autor_nome?: string | null
          created_at?: string | null
          descricao?: string
          id?: string
          severidade?: string
          status?: string
          url?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          key: string
          updated_at: string | null
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stadiums: {
        Row: {
          cidade: string
          created_at: string | null
          fuso_horario: string
          id: string
          nome: string
          pais: string
        }
        ComputedFields: never
        Insert: {
          cidade: string
          created_at?: string | null
          fuso_horario: string
          id?: string
          nome: string
          pais: string
        }
        Update: {
          cidade?: string
          created_at?: string | null
          fuso_horario?: string
          id?: string
          nome?: string
          pais?: string
        }
        Relationships: []
      }
      sync_logs: {
        Row: {
          chamadas_api: number | null
          detalhe: Json | null
          duracao_ms: number | null
          erro: string | null
          executado_em: string
          id: string
          jogos_atualizados: number | null
          jogos_verificados: number | null
          modo: string
          season: string | null
        }
        ComputedFields: never
        Insert: {
          chamadas_api?: number | null
          detalhe?: Json | null
          duracao_ms?: number | null
          erro?: string | null
          executado_em?: string
          id?: string
          jogos_atualizados?: number | null
          jogos_verificados?: number | null
          modo: string
          season?: string | null
        }
        Update: {
          chamadas_api?: number | null
          detalhe?: Json | null
          duracao_ms?: number | null
          erro?: string | null
          executado_em?: string
          id?: string
          jogos_atualizados?: number | null
          jogos_verificados?: number | null
          modo?: string
          season?: string | null
        }
        Relationships: []
      }
      teams: {
        Row: {
          bandeira_emoji: string
          bracket_position: string
          codigo_api: number | null
          confederacao: string | null
          created_at: string | null
          grupo: string
          id: string
          nome_pt: string
        }
        ComputedFields: never
        Insert: {
          bandeira_emoji: string
          bracket_position: string
          codigo_api?: number | null
          confederacao?: string | null
          created_at?: string | null
          grupo: string
          id?: string
          nome_pt: string
        }
        Update: {
          bandeira_emoji?: string
          bracket_position?: string
          codigo_api?: number | null
          confederacao?: string | null
          created_at?: string | null
          grupo?: string
          id?: string
          nome_pt?: string
        }
        Relationships: []
      }
      top4_predictions: {
        Row: {
          alterado_em: string | null
          competicao_id: string
          fase_alteracao: string | null
          id: string
          peso_no_palpite: number
          pontos_calculados: number
          posicao_1: string | null
          posicao_2: string | null
          posicao_3: string | null
          posicao_4: string | null
          quota_id: string
        }
        ComputedFields: never
        Insert: {
          alterado_em?: string | null
          competicao_id: string
          fase_alteracao?: string | null
          id?: string
          peso_no_palpite?: number
          pontos_calculados?: number
          posicao_1?: string | null
          posicao_2?: string | null
          posicao_3?: string | null
          posicao_4?: string | null
          quota_id: string
        }
        Update: {
          alterado_em?: string | null
          competicao_id?: string
          fase_alteracao?: string | null
          id?: string
          peso_no_palpite?: number
          pontos_calculados?: number
          posicao_1?: string | null
          posicao_2?: string | null
          posicao_3?: string | null
          posicao_4?: string | null
          quota_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "top4_predictions_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top4_predictions_quota_id_fkey"
            columns: ["quota_id"]
            isOneToOne: true
            referencedRelation: "quotas"
            referencedColumns: ["id"]
          },
        ]
      }
      wrapped_frases: {
        Row: {
          atualizado_em: string
          competicao_id: string
          frase: string | null
          gerado_em: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          competicao_id: string
          frase?: string | null
          gerado_em?: string
          status?: string
          user_id: string
        }
        Update: {
          atualizado_em?: string
          competicao_id?: string
          frase?: string | null
          gerado_em?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wrapped_frases_competicao_id_fkey"
            columns: ["competicao_id"]
            isOneToOne: false
            referencedRelation: "competicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wrapped_frases_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      vw_capacidade_infra: {
        Row: {
          emails_atual: number | null
          emails_max: number | null
          emails_pct: number | null
          perebas_atual: number | null
          perebas_max: number | null
          perebas_pct: number | null
          quotas_atual: number | null
          quotas_max: number | null
          quotas_pct: number | null
          storage_atual_bytes: number | null
          storage_max_bytes: number | null
          storage_pct: number | null
          threshold_amarelo: number | null
          threshold_vermelho: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_emails_enviados_mes: {
        Row: {
          aprovacoes: number | null
          convites: number | null
          lembretes: number | null
          rejeicoes: number | null
          total_estimado: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_perebas_count: {
        Row: {
          convites_pendentes: number | null
          signups: number | null
          total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      _aplicar_alocacao_r32:
        | {
            Args: {
              p_away: string
              p_fase_completa: boolean
              p_force_reset: boolean
              p_home: string
              p_numero_jogo: number
            }
            Returns: undefined
          }
        | {
            Args: {
              p_away: string
              p_away_origem?: string
              p_fase_completa: boolean
              p_force_reset: boolean
              p_home: string
              p_home_origem?: string
              p_numero_jogo: number
            }
            Returns: undefined
          }
      aceitar_regras: { Args: Record<PropertyKey, never>; Returns: string }
      admin_clear_r32_override: { Args: { p_match_id: string }; Returns: Json }
      admin_list_usuarios: {
        Args: Record<PropertyKey, never>
        Returns: {
          aceitou_regras_em: string
          apelido: string
          ativo: boolean
          cor: string
          created_at: string
          email: string
          email_regras_enviado_em: string
          id: string
          limite_quotas_custom: number
          nome: string
          notificacoes: Json
          quotas_ativas: number
          quotas_outras: number
          quotas_total: number
          role: string
          sigla: string
          ultimo_acesso: string
        }[]
      }
      admin_pesquisa_respostas_flat: {
        Args: { p_pesquisa_id: string }
        Returns: {
          apelido: string
          codigo_respondente: string
          concluida_em: string
          ordem: number
          outros: string
          pergunta: string
          respondido_em: string
          resposta: string
          status_participacao: string
          tipo: string
        }[]
      }
      admin_pesquisa_resultados: {
        Args: { p_pesquisa_id: string }
        Returns: Json
      }
      admin_set_ativo: {
        Args: { p_ativo: boolean; p_user_id: string }
        Returns: undefined
      }
      admin_set_r32_override: {
        Args: { p_away_id: string; p_home_id: string; p_match_id: string }
        Returns: Json
      }
      admin_set_role: {
        Args: { p_role: string; p_user_id: string }
        Returns: undefined
      }
      alertar_capacidade: { Args: Record<PropertyKey, never>; Returns: Json }
      aprovar_lote: {
        Args: { p_aprovar_n?: number; p_lote_id: string }
        Returns: Json
      }
      apurar_incentivos: { Args: { p_slug: string }; Returns: Json }
      arquivamento_copa_ativo: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      ativar_quota_manual: {
        Args: { p_motivo: string; p_quota_id: string }
        Returns: Json
      }
      calcular_premiacao: { Args: { p_quotas_ativas: number }; Returns: Json }
      cancelar_competicao: {
        Args: { p_motivo: string; p_slug: string }
        Returns: Json
      }
      champions_interesse_total: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      champions_interesse_total_publico: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      check_apelido_disponivel: {
        Args: { p_apelido: string }
        Returns: boolean
      }
      check_capacidade: { Args: Record<PropertyKey, never>; Returns: Json }
      cleanup_quotas_incompletas: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      competicao_por_slug: {
        Args: { p_slug: string }
        Returns: {
          api_league_id: number | null
          api_provider: string | null
          api_season: number | null
          created_at: string
          fim: string | null
          formato: string
          id: string
          inicio: string | null
          inscricoes_ate: string | null
          limite_quotas_pereba: number | null
          nome: string
          nome_curto: string
          pesquisa_prazo: string | null
          preco_quota: number | null
          quorum_quotas: number | null
          regulamento_congelado_em: string | null
          regulamento_md: string | null
          slug: string
          status: string
          taxa_admin_tipo: string
          taxa_admin_valor: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "competicoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      compute_default_sigla: { Args: { p_nome: string }; Returns: string }
      congelar_ranking_oficial: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      congelar_regulamento: { Args: { p_slug: string }; Returns: Json }
      consume_invite: { Args: { p_token: string }; Returns: boolean }
      criar_competicao: { Args: { p_payload: Json }; Returns: Json }
      demo_copa2026: { Args: Record<PropertyKey, never>; Returns: Json }
      derivar_periodo: { Args: { p_minuto: string }; Returns: string }
      destaques_landing: { Args: Record<PropertyKey, never>; Returns: Json }
      devolucoes_pendentes: { Args: { p_slug: string }; Returns: Json }
      encerrar_lote_por_decisao: {
        Args: { p_lote_id: string; p_motivo: string }
        Returns: Json
      }
      encerrar_quota_manual: {
        Args: { p_motivo: string; p_quota_id: string }
        Returns: Json
      }
      enviar_comprovante_lote: {
        Args: { p_comprovante_url: string; p_lote_id: string }
        Returns: Json
      }
      fase_atual_copa: { Args: Record<PropertyKey, never>; Returns: string }
      get_arrecadacao_atual: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_arrecadacao_potencial: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_classificacao_grupo: {
        Args: { p_grupo: string }
        Returns: {
          bandeira_emoji: string
          cartoes_amarelos: number
          cartoes_segundo_amarelo: number
          cartoes_vermelhos: number
          classificado_top2: boolean
          derrotas: number
          empates: number
          fair_play: number
          gols_contra: number
          gols_pro: number
          jogos: number
          pontos: number
          posicao: number
          saldo: number
          team_id: string
          team_nome: string
          vitorias: number
        }[]
      }
      get_classificacao_terceiros: {
        Args: Record<PropertyKey, never>
        Returns: {
          bandeira_emoji: string
          classificado_r32: boolean
          fair_play: number
          fifa_ranking: number
          gols_pro: number
          grupo: string
          pontos: number
          posicao_geral: number
          saldo: number
          team_id: string
          team_nome: string
        }[]
      }
      get_estatisticas_palpites: { Args: { p_match_id: string }; Returns: Json }
      get_historico_ranking_quota: {
        Args: { p_quota_id: string }
        Returns: {
          data_snapshot: string
          pontos: number
          posicao: number
          total_quotas_ativas: number
        }[]
      }
      get_invite_by_token: {
        Args: { p_token: string }
        Returns: {
          email: string
          expira_em: string
          id: string
          mensagem: string
          nome: string
          status: string
        }[]
      }
      get_palpites_jogo: {
        Args: { p_match_id: string }
        Returns: {
          apelido: string
          cor: string
          placar_casa: number
          placar_fora: number
          pontos: number
          posicao_ranking: number
          quota_id: string
          quota_numero: number
          sigla: string
          user_id: string
        }[]
      }
      get_palpites_publicos_jogos: {
        Args: { p_user_id: string }
        Returns: {
          casa: string
          data_jogo: string
          fase: string
          fora: string
          match_id: string
          numero: number
          numero_jogo: number
          palpite_casa: number
          palpite_fora: number
          penaltis_casa: number
          penaltis_fora: number
          placar_casa: number
          placar_casa_prorrogacao: number
          placar_fora: number
          placar_fora_prorrogacao: number
          pontos_calculados: number
          slot_casa: string
          slot_visitante: string
          status: string
          team_away_id: string
          team_home_id: string
        }[]
      }
      get_palpites_publicos_top4: {
        Args: { p_user_id: string }
        Returns: {
          alterado_em: string
          fase_alteracao: string
          posicao_1: string
          posicao_2: string
          posicao_3: string
          posicao_4: string
          quota_numero: number
        }[]
      }
      get_perebas_com_palpite_faltante: {
        Args: { p_data_alvo: string }
        Returns: {
          apelido: string
          email: string
          id: string
          nome: string
          palpites_faltantes: number
          recebe_lembretes_email: boolean
        }[]
      }
      get_peso_top4_atual: { Args: Record<PropertyKey, never>; Returns: number }
      get_profile_public: {
        Args: { p_user_id: string }
        Returns: {
          apelido: string
          cor: string
          id: string
          nome: string
          sigla: string
        }[]
      }
      get_ranking_detalhado: {
        Args: Record<PropertyKey, never>
        Returns: {
          apelido: string
          aproveitamento_pct: number
          cor: string
          exatos: number
          jec: number
          jzr: number
          nome: string
          npt: number
          pex: number
          pontos: number
          posicao: number
          quota_id: string
          quota_numero: number
          rdf: number
          res: number
          resultados: number
          rgm: number
          rgv: number
          sigla: string
          top4_p1: string
          top4_p2: string
          top4_p3: string
          top4_p4: string
          top4_peso: number
          user_id: string
          variacao: number
        }[]
      }
      get_ranking_diario: {
        Args: { p_data?: string }
        Returns: {
          apelido: string
          aproveitamento_pct: number
          cor: string
          jec: number
          jzr: number
          npt: number
          pex: number
          pontos: number
          posicao: number
          quota_id: string
          quota_numero: number
          rdf: number
          res: number
          rgm: number
          rgv: number
          sigla: string
          top4_p1: string
          top4_p2: string
          top4_p3: string
          top4_p4: string
          top4_peso: number
          user_id: string
          variacao: number
        }[]
      }
      get_ranking_geral: {
        Args: Record<PropertyKey, never>
        Returns: {
          apelido: string
          cor: string
          exatos: number
          nome: string
          numero: number
          pontos: number
          posicao: number
          quota_id: string
          resultados: number
          sigla: string
          user_id: string
          variacao: number
        }[]
      }
      get_so_voce_achou: {
        Args: { p_match_id: string; p_quota_id: string }
        Returns: Json
      }
      importar_jogos: {
        Args: { p_jogos: Json; p_slug: string; p_substituir?: boolean }
        Returns: Json
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin_competicao: { Args: { p_slug: string }; Returns: boolean }
      is_dono: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_promotor: { Args: { p_slug: string }; Returns: boolean }
      lancar_incentivo_promotor: {
        Args: {
          p_descricao?: string
          p_promotor_id: string
          p_slug: string
          p_valor: number
        }
        Returns: Json
      }
      limite_perebas_hard: { Args: Record<PropertyKey, never>; Returns: number }
      limite_quotas_global_hard: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      limite_quotas_pereba:
        | { Args: { p_user_id: string }; Returns: number }
        | {
            Args: { p_competicao_id: string; p_user_id: string }
            Returns: number
          }
      manifestacao_total: { Args: { p_slug: string }; Returns: Json }
      marcar_email_regras_enviado: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      mudar_status_competicao: {
        Args: { p_novo_status: string; p_slug: string }
        Returns: Json
      }
      nomear_promotor: {
        Args: { p_slug: string; p_user_id: string }
        Returns: Json
      }
      pode_comprar_quota:
        | { Args: { p_user_id: string }; Returns: Json }
        | { Args: { p_quantidade?: number; p_user_id: string }; Returns: Json }
      pode_criar_quota: { Args: Record<PropertyKey, never>; Returns: boolean }
      pode_emitir_convite: { Args: Record<PropertyKey, never>; Returns: Json }
      promote_to_admin: { Args: { p_email: string }; Returns: string }
      promotor_criar_indicacao: {
        Args: { p_email: string; p_slug: string }
        Returns: Json
      }
      promotor_painel: { Args: { p_slug: string }; Returns: Json }
      promotor_revogar_indicacao: { Args: { p_id: string }; Returns: boolean }
      proximo_numero_quota:
        | { Args: { p_user_id: string }; Returns: number }
        | {
            Args: { p_competicao_id: string; p_user_id: string }
            Returns: number
          }
      recompute_peso_jogos: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      recompute_pesos_competicao: {
        Args: { p_competicao_id: string; p_match_ids?: string[] }
        Returns: number
      }
      registrar_devolucao: {
        Args: {
          p_descricao?: string
          p_slug: string
          p_user_id: string
          p_valor: number
        }
        Returns: Json
      }
      registrar_errata: {
        Args: { p_slug: string; p_texto: string }
        Returns: Json
      }
      rejeitar_lote: {
        Args: { p_lote_id: string; p_motivo: string }
        Returns: Json
      }
      resolve_mata_mata_pos_r32: {
        Args: { p_match_id_origem?: string }
        Returns: Json
      }
      resolve_mata_mata_round_of_32: {
        Args: { p_force_admin_override_reset?: boolean }
        Returns: Json
      }
      setting_da_competicao: {
        Args: { p_key: string; p_slug: string }
        Returns: Json
      }
      snapshot_ranking_diario: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      vencedor_real: { Args: { p_match_id: string }; Returns: string }
      wrapped_do_pereba: { Args: { p_user_id?: string }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
