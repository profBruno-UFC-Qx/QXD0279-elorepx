import { Request, Response } from "express"
import { gamificacaoService } from "../services/gamificacao.service.js"

export const gamificacaoController = {
  niveis: (_req: Request, res: Response) => res.json(gamificacaoService.niveis()),
  async missoes(req: Request, res: Response) {
    res.json(await gamificacaoService.listarMissoes(req.user?.id))
  },
  async perfil(req: Request, res: Response) {
    res.json(await gamificacaoService.perfil(req.user!.id))
  },
}