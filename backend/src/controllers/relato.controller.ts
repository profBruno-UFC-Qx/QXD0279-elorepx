import type { Request, Response } from 'express'
import { parse, z } from "zod"
import { relatoService } from "../services/relato.service.js"

const url = z.string().trim().max(500).nullable().optional()
const searchSchema = z.object({ search: z.string().optional() })
const idSchema = z.object({ id: z.coerce.number().int().positive('id inválido') })

const relatoSchema = z.object({
  titulo: z.string().trim().min(3).max(200),
  nome_aluno: z.string().trim().max(120).nullable(),
  texto: z.string().trim().min(10).max(10000),
  fonte_url: z.string().trim().min(5).max(500),
  fonte_nome: z.string().trim().min(2).max(100),
  foto_url: z.string().trim().max(500).nullable(),
})

const filtroSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  olimpiada_id: z.coerce.number().int().positive().optional(),
  assunto: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).optional(),
  minhas: z.enum(['true', 'false']).optional(),
})

export const relatoController = {
  async listar(req: Request, res: Response) {
     const f = parse(filtroSchema, req.query)
        res.json(
          await relatoService.listar(
            { page: f.page, limit: f.limit, search: f.search},
            req.user!,
          ),
        )
  },
  async buscar(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    res.json({ data: await relatoService.buscar(id) })
  },
  async criar(req: Request, res: Response) {
    const dto = parse(relatoSchema, req.body)
    res.status(201).json({ data: await relatoService.criar(dto, req.user!) })
  },
  async atualizar(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    res.json({ data: await relatoService.atualizar(id, parse(relatoSchema, req.body), req.user!) })
  },
  async remover(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    await relatoService.remover(id, req.user!)
    res.status(204).end()
  },
}