import type { Request, Response } from 'express'
import { parse, z } from 'zod'
import { ROLES } from '../entities/User.js'
import { usuarioService } from '../services/usuario.service.js'

const idSchema = z.object({ id: z.coerce.number().int().positive('id inválido') })

const filtroSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  usuario_id: z.coerce.number().int().positive().optional(),
  role: z.enum(ROLES).optional(),
  search: z.string().trim().min(1).optional(),
})

export const usuarioController = {
  async listar(req: Request, res: Response) {
    res.json(await usuarioService.listar(filtroSchema.parse(req.query), req.user!))
  },
  async updateRole(req: Request, res: Response) {
    const { role } = z.object({ role: z.enum(ROLES) }).parse(req.body)
    const { id } = parse(idSchema, req.params)
    res.json(await usuarioService.updateRole(id, role, req.user!.id))
  },
  async remover(req: Request, res: Response) {
    const { id } = parse(idSchema, req.params)
    await usuarioService.remove(id, req.user!.id)
    res.status(204).end()
  },
}
