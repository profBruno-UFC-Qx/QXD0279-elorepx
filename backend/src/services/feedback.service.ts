import type { FindOptionsWhere } from 'typeorm'
import { AppDataSource } from '../database/data-source.js'
import { Feedback } from '../entities/Feedkback.js'
import type { AuthUser } from '../middlewares/auth.js'
import { ForbiddenError, NotFoundError } from '../shared/errors.js'

const repo = () => AppDataSource.getRepository(Feedback)

function serializar(f: Feedback) {
  return { id: f.id, mensagem: f.mensagem, criado_em: f.criadoEm, user_id: f.userId, autor: f.user?.nickname ?? null }
}

async function carregar(id: number) {
  const f = await repo().findOne({ where: { id }, relations: { user: true } })
  if (!f) throw new NotFoundError('Feedback não encontrado')
  return f
}

// regra de posse: admin mexe em todos; os demais só nos que escreveram
function garantirPosse(f: Feedback, user: AuthUser) {
  if (user.role === 'admin') return
  if (f.userId !== user.id) throw new ForbiddenError('Você só pode alterar os seus próprios feedbacks')
}

export const feedbackService = {
  async listar(f: { page: number; limit: number }, user: AuthUser) {
    const where: FindOptionsWhere<Feedback> = {}
    if (user.role !== 'admin') where.userId = user.id // usuário comum só enxerga os próprios

    const [rows, total] = await repo().findAndCount({
      where,
      relations: { user: true },
      order: { id: 'DESC' },
      skip: (f.page - 1) * f.limit,
      take: f.limit,
    })
    return {
      data: rows.map(serializar),
      meta: { page: f.page, limit: f.limit, total, totalPages: Math.max(1, Math.ceil(total / f.limit)) },
    }
  },

  async criar(mensagem: string, user: AuthUser) {
    const f = await repo().save(repo().create({ mensagem, userId: user.id })) // o dono é sempre quem está logado
    return serializar(await carregar(f.id))
  },

  async atualizar(id: number, mensagem: string, user: AuthUser) {
    const f = await carregar(id)
    garantirPosse(f, user)
    f.mensagem = mensagem
    await repo().save(f)
    return serializar(await carregar(id))
  },

  async remover(id: number, user: AuthUser) {
    garantirPosse(await carregar(id), user)
    await repo().delete(id)
  },
}