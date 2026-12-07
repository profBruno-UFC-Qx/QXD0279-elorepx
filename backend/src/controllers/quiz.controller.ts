import type { Request, Response } from 'express'
import { z } from 'zod'
import { NIVEIS_DIFICULDADE } from '../entities/Questao.js'
import { quizService } from '../services/quiz.service.js'

const sorteioSchema = z.object({
  olimpiada_id: z.coerce.number().int().positive().optional(),
  nivel: z.enum(NIVEIS_DIFICULDADE).optional(),
  quantidade: z.coerce.number().int().min(1).max(20).default(5),
})

const corrigirSchema = z.object({
  respostas: z
    .array(z.object({ questao_id: z.number().int().positive(), resposta_dada: z.string().max(5) }))
    .min(1, 'Envie ao menos uma resposta')
    .max(20, 'Máximo de 20 respostas')
    .refine((r) => new Set(r.map((x) => x.questao_id)).size === r.length, 'Questões repetidas no envio'),
})

export const quizController = {
  niveis(_req: Request, res: Response) {
    res.json(quizService.niveis())
  },
  async questoes(req: Request, res: Response) {
    const q = sorteioSchema.parse(req.query)
    res.json(await quizService.sortear({ olimpiadaId: q.olimpiada_id, nivel: q.nivel, quantidade: q.quantidade }))
  },
  async corrigir(req: Request, res: Response) {
    const { respostas } = corrigirSchema.parse(req.body)
    res.json(await quizService.corrigir(req.user!.id, respostas))
  },
}
