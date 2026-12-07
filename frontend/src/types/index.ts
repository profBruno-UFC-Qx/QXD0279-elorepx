export type Role = 'aluno' | 'professor' | 'admin'
export type NivelDificuldade = 'facil' | 'medio' | 'dificil'

export interface AuthUser {
  id: number
  email: string
  nickname: string
  role: Role
  xp: number
  nivel_narrativo: string
  sequencia_dias: number
  created_at: string
}

export interface PageMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface Page<T> {
  data: T[]
  meta: PageMeta
}

export interface Olimpiada {
  id: number
  nome: string
  descricao: string | null
  detalhamento: string | null
  site_oficial: string | null
  rede_social: string | null
  data_inscricao_inicio: string | null
  data_inscricao_fim: string | null
  data_prova: string | null
}

export interface Alternativa {
  id: string
  texto: string
}

export interface QuestaoAdmin {
  id: number
  olimpiada_id: number | null
  olimpiada: { id: number; nome: string } | null
  autor: { id: number; nickname: string } | null
  assunto: string
  nivel_dificuldade: NivelDificuldade
  enunciado: string
  alternativas: Alternativa[]
  resposta_correta: string
}

export interface QuestaoPayload {
  olimpiada_id: number
  assunto: string
  nivel_dificuldade: NivelDificuldade
  enunciado: string
  alternativas: Alternativa[]
  resposta_correta: string
}

export const ROTULO_NIVEL: Record<NivelDificuldade, string> = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' }
export const ROTULO_ROLE: Record<Role, string> = { aluno: 'Aluno', professor: 'Professor', admin: 'Administrador' }
