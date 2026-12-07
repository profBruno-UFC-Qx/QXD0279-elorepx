import type { Request, Response } from 'express'
import { parse, z } from "zod"
import { cientistaService } from "../services/cientista.service.js"

const url = z.string().trim().max(500).nullable()
const idSchema = z.object({ id: z.coerce.number().int().positive('id inválido') })

const cientistaSchema = z.object({
  nome: z.string().trim().min(2).max(120),
  biografia: z.string().trim().min(10).max(10000),
  foto_url: url,
  fonte_url: url,
  fonte_licenca: z.string().trim().max(100).nullable(),
  importado_em: z.string()
})

const filtroSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  cientista_id: z.coerce.number().int().positive().optional(),
  assunto: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).optional(),
  minhas: z.enum(['true', 'false']).optional(),
})

export const cientistaController = {
  async listar(req: Request, res: Response) {
     const f = parse(filtroSchema, req.query)
        res.json(
          await cientistaService.listar(
            { page: f.page, limit: f.limit, search: f.search},
            req.user!,
          ),
        )
  },
  async buscar(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    res.json({ data: await cientistaService.buscar(id) })
  },
  async criar(req: Request, res: Response) {
    const dto = parse(cientistaSchema, req.body)
    res.status(201).json({ data: await cientistaService.criar(dto, req.user!) })
  },
  async atualizar(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    res.json({ data: await cientistaService.atualizar(id, parse(cientistaSchema, req.body), req.user!) })
  },
  async remover(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    await cientistaService.remover(id, req.user!)
    res.status(204).end()
  },
}