import bcrypt from 'bcryptjs'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Olimpiada } from '../entities/Olimpiada.js'
import { User, type Role } from '../entities/User.js'
import { AppDataSource } from './data-source.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const MEDALHAS = [
  { codigo: 'primeira_questao', nome: 'Primeira questão', descricao: 'Respondeu a sua primeira questão.' },
  { codigo: 'primeiro_quiz', nome: 'Primeiro simulado', descricao: 'Concluiu o seu primeiro simulado.' },
  { codigo: '100_questoes', nome: 'Centenário', descricao: 'Respondeu 100 questões.' },
  { codigo: 'sequencia_3_dias', nome: 'Constância', descricao: 'Estudou 3 dias seguidos.' },
  { codigo: 'sequencia_7_dias', nome: 'Semana de foco', descricao: 'Estudou 7 dias seguidos.' },
  { codigo: 'sequencia_30_dias', nome: 'Mês de ouro', descricao: 'Estudou 30 dias seguidos.' },
]

const OLIMPIADA_POR_ASSUNTO: Record<string, string> = {
  Astronomia: 'OBA',
  Física: 'OBFEP',
  Química: 'OBQ',
  Biologia: 'ONC',
}

const USUARIOS_INICIAIS: { email: string; senha: string; nickname: string; role: Role }[] = [
  { email: 'admin@elorepx.com', senha: 'Admin@123', nickname: 'Admin', role: 'admin' },
  { email: 'professor@elorepx.com', senha: 'Professor@123', nickname: 'ProfessorExemplo', role: 'professor' },
  { email: 'aluno@elorepx.com', senha: 'Aluno@123', nickname: 'AlunoExemplo', role: 'aluno' },
]

async function semearUsuarios() {
  const repo = AppDataSource.getRepository(User)
  for (const u of USUARIOS_INICIAIS) {
    if (await repo.existsBy({ email: u.email })) continue
    await repo.save(repo.create({ email: u.email, nickname: u.nickname, role: u.role, passwordHash: await bcrypt.hash(u.senha, 10) }))
  }
}

async function semearConteudo() {
  if ((await AppDataSource.getRepository(Olimpiada).count()) > 0) return

  const sql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8')
  const conn = (AppDataSource.driver as unknown as { databaseConnection: { exec(sql: string): void } }).databaseConnection
  conn.exec(sql)

  for (const [assunto, sigla] of Object.entries(OLIMPIADA_POR_ASSUNTO)) {
    await AppDataSource.query(
      `update questoes set olimpiada_id = (select id from olimpiadas where nome = ?) where assunto = ? and olimpiada_id is null`,
      [sigla, assunto],
    )
  }
}

export async function runSeed() {
  await semearConteudo();
  await semearUsuarios();
}

