import { AppDataSource } from '../database/data-source.js'
import { CuriosidadeDoDia } from '../entities/CuriosidadeDoDia.js'
import { llmClient } from '../lib/llm/index.js'
import { TEMAS_COTIDIANO } from '../lib/temas/temas.js'

const repo = () => AppDataSource.getRepository(CuriosidadeDoDia)

function dataDeHojeNoBrasil(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' })
}

function temaDoDia(hoje: string): string {
  const [a, m, d] = hoje.split('-').map(Number)
  const diaDoAno = Math.floor((Date.UTC(a, m - 1, d) - Date.UTC(a, 0, 0)) / 86_400_000)
  return TEMAS_COTIDIANO[diaDoAno % TEMAS_COTIDIANO.length]
}

export const curiosidadeService = {
  async doDia() {
    const hoje = dataDeHojeNoBrasil()
    const existente = await repo().findOneBy({ data: hoje })
    if (existente) return { tema: existente.tema, texto: existente.texto }

    const tema = temaDoDia(hoje)
    const prompt = `Explique de forma simples e envolvente, para um estudante de ensino fundamental/médio, a seguinte curiosidade científica do cotidiano: "${tema}". Máximo 3 parágrafos curtos.`
    const texto = await llmClient.gerarTexto(prompt)

    try {
      await repo().insert({ data: hoje, tema, texto })
    } catch {
      const jaExiste = await repo().findOneByOrFail({ data: hoje })
      return { tema: jaExiste.tema, texto: jaExiste.texto }
    }
    return { tema, texto }
  },

  async deQuestao(tema: string) {
    const prompt = `Você é um divulgador científico para estudantes de ensino fundamental e médio. A questão de olimpíada abaixo é apenas o ponto de partida. Identifique o conceito científico central e explique, em linguagem simples e em até 3 parágrafos curtos, onde ele aparece no cotidiano. Não comente a questão, as alternativas nem estratégias de prova. Responda em texto simples, sem formatação Markdown. Assunto e questão: ${tema}`
    return llmClient.gerarTexto(prompt)
  },
}
