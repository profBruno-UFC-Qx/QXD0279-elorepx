import { In, Like } from 'typeorm'
import { z } from 'zod'
import { AppDataSource } from '../database/data-source.js'
import { TentativaResposta } from '../entities/TentativaResposta.js'
import { User } from '../entities/User.js'

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

const taxa = (acertos: number, total: number) => (total === 0 ? 0 : Math.round((acertos / total) * 100))

export const desempenhoService = {
  async resumo() {
    const tentativas = AppDataSource.getRepository(TentativaResposta)

    const porAssunto = await tentativas
      .createQueryBuilder('t')
      .innerJoin('t.questao', 'q')
      .innerJoin('t.user', 'u', "u.role = 'aluno'")
      .select('q.assunto', 'assunto')
      .addSelect('COUNT(*)', 'total')
      .addSelect('SUM(CASE WHEN t.correta THEN 1 ELSE 0 END)', 'acertos')
      .groupBy('q.assunto')
      .orderBy('q.assunto', 'ASC')
      .getRawMany<{ assunto: string; total: string; acertos: string }>()

    const assuntos = porAssunto.map((r) => ({
      assunto: r.assunto,
      total: Number(r.total),
      acertos: Number(r.acertos),
      taxa_acerto: taxa(Number(r.acertos), Number(r.total)),
    }))
    const total = assuntos.reduce((s, a) => s + a.total, 0)
    const acertos = assuntos.reduce((s, a) => s + a.acertos, 0)

    return {
      total_alunos: await AppDataSource.getRepository(User).countBy({ role: 'aluno' }),
      total_respostas: total,
      taxa_acerto_geral: taxa(acertos, total),
      por_assunto: assuntos,
    }
  },

  async alunos(params: { page: number; limit: number; search?: string }) {
    const [alunos, total] = await AppDataSource.getRepository(User).findAndCount({
      where: { role: 'aluno', ...(params.search ? { nickname: Like(`%${params.search}%`) } : {}) },
      order: { xp: 'DESC', id: 'ASC' },
      skip: (params.page - 1) * params.limit,
      take: params.limit,
    })

    const stats = alunos.length
      ? await AppDataSource.getRepository(TentativaResposta)
          .createQueryBuilder('t')
          .select('t.user_id', 'user_id')
          .addSelect('COUNT(*)', 'total')
          .addSelect('SUM(CASE WHEN t.correta THEN 1 ELSE 0 END)', 'acertos')
          .where({ userId: In(alunos.map((a) => a.id)) })
          .groupBy('t.user_id')
          .getRawMany<{ user_id: number; total: string; acertos: string }>()
      : []
    const porUsuario = new Map(stats.map((s) => [Number(s.user_id), s]))

    const data = alunos.map((a) => {
      const s = porUsuario.get(a.id)
      const t = Number(s?.total ?? 0)
      const ac = Number(s?.acertos ?? 0)
      return { id: a.id, nickname: a.nickname, xp: a.xp, nivel_narrativo: a.nivelNarrativo, sequencia_dias: a.sequenciaDias, total_respostas: t, acertos: ac, taxa_acerto: taxa(ac, t) }
    })
    return { data, meta: { page: params.page, limit: params.limit, total, totalPages: Math.max(1, Math.ceil(total / params.limit)) } }
    // return (data, total, params.page, params.limit)
  },
}
