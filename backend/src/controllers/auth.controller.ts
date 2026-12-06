import type { Request, Response } from 'express'
import { z } from 'zod'
import { authService } from '../services/auth.service.js'
import { parse } from '../shared/validation.js'

const registerSchema = z.object({
  email: z.email('E-mail inválido').max(120),
  password: z.string().min(6, 'A senha precisa de pelo menos 6 caracteres').max(72),
  nickname: z.string().trim().min(3, 'O apelido precisa de pelo menos 3 caracteres').max(30),
})

const loginSchema = z.object({
  email: z.email('E-mail inválido'),
  password: z.string().min(1, 'Informe a senha'),
})

export const authController = {
  async register(req: Request, res: Response) {
    res.status(201).json({ data: await authService.register(parse(registerSchema, req.body)) })
  },
  async login(req: Request, res: Response) {
    res.json({ data: await authService.login(parse(loginSchema, req.body)) })
  },
  async logout(req: Request, res: Response) {
    await authService.logout(req.user!);
    res.status(204).end()
  },
  async me(req: Request, res: Response) {
    res.json({ data: await authService.me(req.user!.id) })
  }
}