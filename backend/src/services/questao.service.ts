import { Like, type FindOptionsWhere } from 'typeorm'
import { AppDataSource } from '../database/data-source.js'
import { Olimpiada } from '../entities/Olimpiada.js'
import { Questao, type Alternativa, type NivelDificuldade } from '../entities/Questao.js'
import type { AuthUser } from '../middlewares/auth.js'
import { ForbiddenError, NotFoundError, ValidationError } from '../shared/errors.js'

const repo = () => AppDataSource.getRepository(Questao)

export interface QuestaoDto {
  olimpiada_id: number
  assunto: string
  nivel_dificuldade: NivelDificuldade
  enunciado: string
  alternativas: Alternativa[]
  resposta_correta: string
}

function serializar(q: Questao) {
  return {
    id: q.id,
    olimpiada_id: q.olimpiadaId,
    olimpiada: q.olimpiada ? { id: q.olimpiada.id, nome: q.olimpiada.nome } : null,
    autor: q.autor ? { id: q.autor.id, nickname: q.autor.nickname } : null,
    assunto: q.assunto,
    nivel_dificuldade: q.nivelDificuldade,
    enunciado: q.enunciado,
    alternativas: q.alternativas,
    resposta_correta: q.respostaCorreta,
  }
}

async function carregar(id: number) {
  const q = await repo().findOne({ where: { id }, relations: { olimpiada: true, autor: true } })
  if (!q) throw new NotFoundError('Questão não encontrada')
  return q
}

function garantirPosse(q: Questao, user: AuthUser) {
  if (user.role === 'admin') return
  if (q.autorId !== user.id) throw new ForbiddenError('Você só pode alterar as questões que você criou')
}

async function garantirOlimpiada(id: number) {
  if (!(await AppDataSource.getRepository(Olimpiada).existsBy({ id }))) {
    throw new ValidationError('Dados inválidos', [{ field: 'olimpiada_id', message: 'Olimpíada informada não existe' }])
  }
}

export const questaoService = {
  async listar(
    f: { page: number; limit: number; olimpiadaId?: number; nivel?: NivelDificuldade; assunto?: string; search?: string; minhas?: boolean },
    user: AuthUser,
  ) {
    
    const where: FindOptionsWhere<Questao> = {}
    if (f.olimpiadaId) where.olimpiadaId = f.olimpiadaId
    if (f.nivel) where.nivelDificuldade = f.nivel
    if (f.assunto) where.assunto = f.assunto
    if (f.search) where.enunciado = Like(`%${f.search}%`)
    if (f.minhas) where.autorId = user.id

    const [rows, total] = await repo().findAndCount({
      where,
      relations: { olimpiada: true, autor: true },
      order: { id: 'DESC' },
      skip: (f.page - 1) * f.limit,
      take: f.limit,
    })
    return {
      data: rows.map(serializar),
      meta: { page: f.page, limit: f.limit, total, totalPages: Math.max(1, Math.ceil(total / f.limit)) },
    }
  },

  async buscar(id: number) {
    return serializar(await carregar(id))
  },

  async criar(dto: QuestaoDto, user: AuthUser) {
    await garantirOlimpiada(dto.olimpiada_id)
    const q = await repo().save(
      repo().create({
        olimpiadaId: dto.olimpiada_id,
        autorId: user.id,
        assunto: dto.assunto,
        nivelDificuldade: dto.nivel_dificuldade,
        enunciado: dto.enunciado,
        alternativas: dto.alternativas,
        respostaCorreta: dto.resposta_correta,
      }),
    )
    return serializar(await carregar(q.id))
  },

  async atualizar(id: number, dto: QuestaoDto, user: AuthUser) {
    const q = await carregar(id)
    garantirPosse(q, user)
    await garantirOlimpiada(dto.olimpiada_id)
    await repo().update(id, {
      olimpiadaId: dto.olimpiada_id,
      assunto: dto.assunto,
      nivelDificuldade: dto.nivel_dificuldade,
      enunciado: dto.enunciado,
      alternativas: dto.alternativas,
      respostaCorreta: dto.resposta_correta,
    })
    return serializar(await carregar(id))
  },

  async remover(id: number, user: AuthUser) {
    garantirPosse(await carregar(id), user)
    await repo().delete(id)
  },
}