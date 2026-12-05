import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Olimpiada } from '../entities/Olimpiada.js'
import { AppDataSource } from './data-source.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const OLIMPIADA_POR_ASSUNTO: Record<string, string> = {
  Astronomia: 'OBA',
  Física: 'OBFEP',
  Química: 'OBQ',
  Biologia: 'ONC',
}

export async function runSeed() {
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