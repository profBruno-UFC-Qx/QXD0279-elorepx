import type { Request, Response } from 'express'
import { parse, z } from 'zod'
import { olimpiadaService } from '../services/olimpiada.service.js'

const data = z.iso.date().nullable().optional().default(null)
const texto = z.string().trim().max(5000).nullable().optional().default(null)

const idSchema = z.object({ id: z.coerce.number().int().positive('id inválido') })


const filtroSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  olimpiada_id: z.coerce.number().int().positive().optional(),
  assunto: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).optional(),
  minhas: z.enum(['true', 'false']).optional(),
})

const olimpiadaSchema = z
  .object({
    nome: z.string().trim().min(2).max(120),
    descricao: texto,
    detalhamento: texto,
    site_oficial: z.string().trim().max(300).nullable().optional().default(null),
    rede_social: z.string().trim().max(300).nullable().optional().default(null),
    data_inscricao_inicio: data,
    data_inscricao_fim: data,
    data_prova: data,
  })
  .refine((o) => !o.data_inscricao_inicio || !o.data_inscricao_fim || o.data_inscricao_inicio <= o.data_inscricao_fim, {
    message: 'O início das inscrições deve ser anterior ao fim',
    path: ['data_inscricao_fim'],
  })

export const olimpiadaController = {
  async listar(req: Request, res: Response) {
     const f = parse(filtroSchema, req.query)
        res.json(
          await olimpiadaService.listar(
            { page: f.page, limit: f.limit, search: f.search},
            req.user!,
          ),
        )
  },
  async buscar(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    res.json({ data: await olimpiadaService.buscar(id) })
  },
  async criar(req: Request, res: Response) {
    const dto = parse(olimpiadaSchema, req.body)
    res.status(201).json({ data: await olimpiadaService.criar(dto, req.user!) })
  },
  async atualizar(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    res.json({ data: await olimpiadaService.atualizar(id, parse(olimpiadaSchema, req.body), req.user!) })
  },
  async remover(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    await olimpiadaService.remover(id, req.user!)
    res.status(204).end()
  },
}