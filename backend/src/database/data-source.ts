import 'reflect-metadata'
import { DataSource } from 'typeorm'
import { env } from '../config/env.js'
import { Cientista } from '../entities/Cientista.js'
import { Missao } from '../entities/Missao.js'
import { Olimpiada } from '../entities/Olimpiada.js'
import { Questao } from '../entities/Questao.js'
import { RelatoAluno } from '../entities/RelatoAluno.js'
import { RevokedToken } from '../entities/RevokedToken.js'
import { User } from '../entities/User.js'

export const AppDataSource = new DataSource({
  type: 'better-sqlite3',
  database: env.DATABASE_PATH,
  entities: [Olimpiada, Questao, Cientista, RelatoAluno, Missao, User, RevokedToken],
  synchronize: true,
})