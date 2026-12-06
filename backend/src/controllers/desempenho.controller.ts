import type { Request, Response } from 'express'
import { z } from 'zod'
import { desempenhoService } from '../services/desempenho.service.js'

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

export const desempenhoController = {
  async resumo(_req: Request, res: Response) {
    res.json(await desempenhoService.resumo())
  },
  async alunos(req: Request, res: Response) {
    const { search } = z.object({ search: z.string().trim().min(1).optional() }).parse(req.query)
    res.json(await desempenhoService.alunos({ ...paginationSchema.parse(req.query), search }))
  },
}