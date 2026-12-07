import type { Request, Response } from 'express'
import { z } from 'zod'
import { feedbackService } from '../services/feedback.service.js'
import { parse } from '../shared/validation.js'

const idSchema = z.object({ id: z.coerce.number().int().positive('id inválido') })

const paginaSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

const feedbackSchema = z.object({
  mensagem: z.string().trim().min(5, 'Escreva pelo menos 5 caracteres').max(2000),
})

export const feedbackController = {
  async listar(req: Request, res: Response) {
    res.json(await feedbackService.listar(parse(paginaSchema, req.query), req.user!))
  },
  async criar(req: Request, res: Response) {
    const { mensagem } = parse(feedbackSchema, req.body)
    const f = await feedbackService.criar(mensagem, req.user!)
    res.status(201).location(`/api/feedback/${f.id}`).json({ data: f })
  },
  async atualizar(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    const { mensagem } = parse(feedbackSchema, req.body)
    res.json({ data: await feedbackService.atualizar(id, mensagem, req.user!) })
  },
  async remover(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    await feedbackService.remover(id, req.user!)
    res.status(204).end()
  },
}