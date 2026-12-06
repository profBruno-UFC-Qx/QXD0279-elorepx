import type { EntityManager } from 'typeorm'
import { AppDataSource } from '../database/data-source.js'
import { Medalha } from '../entities/Medalha.js'
import { Missao } from '../entities/Missao.js'
import { TentativaResposta } from '../entities/TentativaResposta.js'
import { User } from '../entities/User.js'
import { UsuarioMedalha } from '../entities/UsuarioMedalha.js'
import { UsuarioMissao } from '../entities/UsuarioMissao.js'
import { NIVEIS_NARRATIVOS, calcularNivelNarrativo } from '../lib/niveis.js'
import { NotFoundError } from '../shared/errors.js'

export const XP_POR_ACERTO = 10

export interface ResultadoValido {
  assunto: string
  correta: boolean
}

export interface ProgressoGamificacao {
  xpGanho: number
  nivelAtual: string
  subiuDeNivel: boolean
  conquistasNovas: { codigo: string; nome: string }[]
}

function dataNoFuso(offsetDias = 0): string {
  return new Date(Date.now() + offsetDias * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' })
}

export const gamificacaoService = {
  niveis: () => NIVEIS_NARRATIVOS,

  async atualizarProgressoMissoes(m: EntityManager, userId: number, resultados: ResultadoValido[]) {
    const acertosPorAssunto: Record<string, number> = {}
    let totalAcertos = 0
    for (const r of resultados) {
      if (!r.correta) continue
      acertosPorAssunto[r.assunto] = (acertosPorAssunto[r.assunto] ?? 0) + 1
      totalAcertos++
    }
    if (totalAcertos === 0) return

    const missoes = await m.find(Missao)
    const progressos = await m.findBy(UsuarioMissao, { userId })
    const porMissao = new Map(progressos.map((p) => [p.missaoId, p]))

    for (const missao of missoes) {
      const assunto = missao.meta.assunto ?? null
      const incremento = assunto === null ? totalAcertos : (acertosPorAssunto[assunto] ?? 0)
      if (incremento === 0) continue

      const atual = porMissao.get(missao.id)
      if (atual?.concluida) continue

      const novo = Math.min(missao.meta.quantidade, (atual?.progresso ?? 0) + incremento)
      await m.save(UsuarioMissao, {
        userId,
        missaoId: missao.id,
        progresso: novo,
        concluida: novo >= missao.meta.quantidade,
      })
    }
  },

  async atualizarXpNivelEConquistas(m: EntityManager, userId: number, resultados: ResultadoValido[]): Promise<ProgressoGamificacao> {
    const acertos = resultados.filter((r) => r.correta).length
    const xpGanho = acertos * XP_POR_ACERTO

    const user = await m.findOneByOrFail(User, { id: userId })
    const nivelAnterior = user.nivelNarrativo
    user.xp += xpGanho
    user.nivelNarrativo = calcularNivelNarrativo(user.xp)

    const hoje = dataNoFuso()
    const ontem = dataNoFuso(-1)
    if (user.ultimaAtividade === hoje) {
      // mantém a sequência
    } else if (user.ultimaAtividade === ontem) {
      user.sequenciaDias += 1
    } else {
      user.sequenciaDias = 1
    }
    user.ultimaAtividade = hoje
    await m.save(user)

    const totalApos = await m.countBy(TentativaResposta, { userId })
    const totalAntes = totalApos - resultados.length

    const codigos: string[] = []
    if (totalAntes === 0 && totalApos > 0) codigos.push('primeira_questao', 'primeiro_quiz')
    if (totalAntes < 100 && totalApos >= 100) codigos.push('100_questoes')
    if (user.sequenciaDias === 3) codigos.push('sequencia_3_dias')
    if (user.sequenciaDias === 7) codigos.push('sequencia_7_dias')
    if (user.sequenciaDias === 30) codigos.push('sequencia_30_dias')

    const conquistasNovas: { codigo: string; nome: string }[] = []
    if (codigos.length > 0) {
      const medalhas = await m.createQueryBuilder(Medalha, 'm').where('m.codigo IN (:...codigos)', { codigos }).getMany()
      for (const medalha of medalhas) {
        const jaTem = await m.existsBy(UsuarioMedalha, { userId, medalhaId: medalha.id })
        if (jaTem) continue
        await m.save(UsuarioMedalha, { userId, medalhaId: medalha.id })
        conquistasNovas.push({ codigo: medalha.codigo, nome: medalha.nome })
      }
    }

    return { xpGanho, nivelAtual: user.nivelNarrativo, subiuDeNivel: user.nivelNarrativo !== nivelAnterior, conquistasNovas }
  },

  /** Missões com o progresso do usuário (se logado). Mantém o formato consumido pelo MissionCard. */
  async listarMissoes(userId?: number) {
    const missoes = await AppDataSource.getRepository(Missao).find({ order: { ordem: 'ASC', id: 'ASC' } })
    const progressos = userId ? await AppDataSource.getRepository(UsuarioMissao).findBy({ userId }) : []
    const porMissao = new Map(progressos.map((p) => [p.missaoId, p]))

    return missoes.map((missao) => {
      const p = porMissao.get(missao.id)
      return {
        id: missao.id,
        titulo: missao.titulo,
        descricao: missao.descricao,
        meta: missao.meta,
        usuario_missoes: p ? [{ progresso: p.progresso, concluida: p.concluida }] : [],
      }
    })
  },

  async perfil(userId: number) {
    const user = await AppDataSource.getRepository(User).findOneBy({ id: userId })
    if (!user) throw new NotFoundError('Usuário não encontrado')

    const catalogo = await AppDataSource.getRepository(Medalha).find({ order: { id: 'ASC' } })
    const conquistadas = await AppDataSource.getRepository(UsuarioMedalha).findBy({ userId })

    return {
      perfil: {
        nickname: user.nickname,
        email: user.email,
        role: user.role,
        xp: user.xp,
        nivel_narrativo: user.nivelNarrativo,
        sequencia_dias: user.sequenciaDias,
        created_at: user.createdAt,
      },
      catalogoMedalhas: catalogo.map((c) => ({ id: c.id, codigo: c.codigo, nome: c.nome, descricao: c.descricao })),
      conquistadas: conquistadas.map((c) => ({ medalha_id: c.medalhaId, conquistada_em: c.conquistadaEm })),
    }
  },
}
