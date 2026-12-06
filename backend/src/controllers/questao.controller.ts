import type { Request, Response } from 'express'
import { z } from 'zod'
import { NIVEIS_DIFICULDADE } from '../entities/Questao.js'
import { questaoService } from '../services/questao.service.js'
import { parse } from '../shared/validation.js'

const idSchema = z.object({ id: z.coerce.number().int().positive('id inválido') })

const filtroSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  olimpiada_id: z.coerce.number().int().positive().optional(),
  nivel: z.enum(NIVEIS_DIFICULDADE).optional(),
  assunto: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).optional(),
  minhas: z.enum(['true', 'false']).optional(),
})

const questaoSchema = z
  .object({
    olimpiada_id: z.number().int().positive(),
    assunto: z.string().trim().min(2).max(60),
    nivel_dificuldade: z.enum(NIVEIS_DIFICULDADE),
    enunciado: z.string().trim().min(10).max(2000),
    alternativas: z
      .array(z.object({ id: z.string().trim().min(1).max(5), texto: z.string().trim().min(1).max(500) }))
      .min(2, 'Informe ao menos 2 alternativas')
      .max(5),
    resposta_correta: z.string().trim().min(1),
  })
  .superRefine((q, ctx) => {
    const ids = q.alternativas.map((a) => a.id)
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['alternativas'], message: 'As alternativas não podem ter ids repetidos' })
    }
    if (!ids.includes(q.resposta_correta)) {
      ctx.addIssue({ code: 'custom', path: ['resposta_correta'], message: 'A resposta correta deve ser uma das alternativas' })
    }
  })

export const questaoController = {
  async listar(req: Request, res: Response) {
    const f = parse(filtroSchema, req.query)
    res.json(
      await questaoService.listar(
        { page: f.page, limit: f.limit, olimpiadaId: f.olimpiada_id, nivel: f.nivel, assunto: f.assunto, search: f.search, minhas: f.minhas === 'true' },
        req.user!,
      ),
    )
  },
  async buscar(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    res.json({ data: await questaoService.buscar(id) })
  },
  async criar(req: Request, res: Response) {
    const q = await questaoService.criar(parse(questaoSchema, req.body), req.user!)
    res.status(201).location(`/api/questoes/${q.id}`).json({ data: q })
  },
  async atualizar(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    res.json({ data: await questaoService.atualizar(id, parse(questaoSchema, req.body), req.user!) })
  },
  async remover(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    await questaoService.remover(id, req.user!)
    res.status(204).end()
  },
}