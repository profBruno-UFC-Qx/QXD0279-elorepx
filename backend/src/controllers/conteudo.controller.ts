import type { Request, Response } from "express"
import z from "zod"
import { curiosidadeService } from "../services/curiosidade.service.js"
import { obterApodTraduzido } from '../services/nasa.service.js'

export const conteudoDinamicoController = {
  async curiosidadeDoDia(_req: Request, res: Response) {
    try {
      res.json(await curiosidadeService.doDia())
    } catch (err) {
      console.error('[curiosidade-do-dia] erro:', (err as Error).message)
      res.status(502).json({ error: 'Não foi possível gerar a curiosidade de hoje.' })
    }
  },
  async nasaApod(_req: Request, res: Response) {
    try {
      res.json(await obterApodTraduzido())
    } catch (err) {
      console.error('[conteudo/nasa] erro:', (err as Error).message)
      res.status(502).json({ error: 'Não foi possível obter o conteúdo da NASA no momento.' })
    }
  },
  async curiosidadeDeQuestao(req: Request, res: Response) {
    const { tema } = z.object({ tema: z.string().trim().min(1).max(3000) }).parse(req.body)
    try {
      res.json({ curiosidade: await curiosidadeService.deQuestao(tema) })
    } catch (err) {
      console.error('[ia/curiosidade] erro ao chamar LLM:', (err as Error).message)
      res.status(502).json({ error: 'Falha ao gerar curiosidade. Tente novamente.' })
    }
  },
}