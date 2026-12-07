import { In } from 'typeorm'
import { AppDataSource } from '../database/data-source.js'
import { Questao, type NivelDificuldade } from '../entities/Questao.js'
import { TentativaResposta } from '../entities/TentativaResposta.js'
import { llmClient } from '../lib/llm/index.js'
import { gamificacaoService, type ProgressoGamificacao } from './gamificacao.service.js'

export const NIVEIS_QUIZ: { id: NivelDificuldade; nome: string; descricao: string }[] = [
  { id: 'facil', nome: 'Fácil', descricao: 'Conceitos fundamentais e questões introdutórias.' },
  { id: 'medio', nome: 'Médio', descricao: 'Aplicação de conceitos e raciocínio em duas etapas.' },
  { id: 'dificil', nome: 'Difícil', descricao: 'Questões no estilo das fases finais das olimpíadas.' },
]

export interface RespostaEnviada {
  questao_id: number
  resposta_dada: string
}

async function explicar(prompt: string): Promise<string | null> {
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    try {
      const texto = (await llmClient.gerarTexto(prompt))?.trim()
      if (texto) return texto
    } catch (err) {
      console.error('[quiz/corrigir] falha ao gerar explicação:', (err as Error).message)
    }
  }
  return null
}

function montarPrompt(q: Questao, respostaDada: string) {
  const textoDe = (id: string) => q.alternativas.find((a) => a.id === id)?.texto ?? id
  const lista = q.alternativas.map((a) => `${a.id}) ${a.texto}`).join('\n')
  return `Você é um professor explicando ciências para um estudante de ensino fundamental/médio se preparando para olimpíadas científicas.

Questão: ${q.enunciado}
Alternativas:
${lista}
Assunto: ${q.assunto}
Resposta correta: ${q.respostaCorreta}) ${textoDe(q.respostaCorreta)}
Resposta do aluno: ${respostaDada}) ${textoDe(respostaDada)}

Explique, em até 3 parágrafos curtos, em linguagem simples e texto sem formatação Markdown, por que a resposta correta é a alternativa ${q.respostaCorreta} e não a ${respostaDada}.`
}

export const quizService = {
  niveis: () => NIVEIS_QUIZ,
  async sortear(params: { olimpiadaId?: number; nivel?: NivelDificuldade; quantidade: number }) {
    const qb = AppDataSource.getRepository(Questao)
      .createQueryBuilder('q')
      .select(['q.id', 'q.assunto', 'q.enunciado', 'q.alternativas', 'q.imagemUrl', 'q.imagemAlt'])
      .orderBy('RANDOM()')
      .limit(params.quantidade)

    if (params.olimpiadaId) qb.andWhere('q.olimpiada_id = :oid', { oid: params.olimpiadaId })
    if (params.nivel) qb.andWhere('q.nivel_dificuldade = :nivel', { nivel: params.nivel })

    const questoes = await qb.getMany()
    return questoes.map((q) => ({
      id: q.id,
      assunto: q.assunto,
      enunciado: q.enunciado,
      alternativas: q.alternativas,
      imagem_url: q.imagemUrl,
      imagem_alt: q.imagemAlt,
    }))
  },

  async corrigir(userId: number, respostas: RespostaEnviada[]) {
    const ids = [...new Set(respostas.map((r) => r.questao_id))]
    const questoes = await AppDataSource.getRepository(Questao).findBy({ id: In(ids) })
    const porId = new Map(questoes.map((q) => [q.id, q]))
    const validas = respostas.filter((r) => porId.has(r.questao_id))

    const resultados = await Promise.all(
      validas.map(async (r) => {
        const q = porId.get(r.questao_id)!
        const correta = q.respostaCorreta === r.resposta_dada
        const explicacao = correta ? null : await explicar(montarPrompt(q, r.resposta_dada))
        return {
          questao_id: q.id,
          assunto: q.assunto,
          correta,
          resposta_correta: q.respostaCorreta,
          explicacao,
        }
      }),
    )

    const gamificacao: ProgressoGamificacao = await AppDataSource.transaction(async (m) => {
      await m.insert(
        TentativaResposta,
        resultados.map((r) => ({
          userId,
          questaoId: r.questao_id,
          respostaDada: validas.find((v) => v.questao_id === r.questao_id)!.resposta_dada,
          correta: r.correta,
        })),
      )
      await gamificacaoService.atualizarProgressoMissoes(m, userId, resultados)
      return gamificacaoService.atualizarXpNivelEConquistas(m, userId, resultados)
    })

    const resumoPorAssunto: Record<string, { acertos: number; total: number }> = {}
    for (const r of resultados) {
      resumoPorAssunto[r.assunto] ??= { acertos: 0, total: 0 }
      resumoPorAssunto[r.assunto].total++
      if (r.correta) resumoPorAssunto[r.assunto].acertos++
    }

    return {
      resultados,
      resumoPorAssunto,
      totalAcertos: resultados.filter((r) => r.correta).length,
      totalQuestoes: resultados.length,
      gamificacao,
    }
  },
}
