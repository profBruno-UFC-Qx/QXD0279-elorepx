import 'reflect-metadata'
import { DataSource } from 'typeorm'
import { env } from '../config/env.js'
import { Olimpiada } from '../entities/Olimpiada.js'

export const AppDataSource = new DataSource({
  type: 'better-sqlite3',
  database: env.DATABASE_PATH,
  entities: [Olimpiada],
  synchronize: true,
})