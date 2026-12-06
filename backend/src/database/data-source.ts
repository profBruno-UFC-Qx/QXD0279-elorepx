import 'reflect-metadata'
import { DataSource } from 'typeorm'
import { env } from '../config/env.js'
import { Cientista } from '../entities/Cientista.js'
import { CuriosidadeDoDia } from '../entities/CuriosidadeDoDia.js'
import { Feedback } from '../entities/Feedback.js'
import { Medalha } from '../entities/Medalha.js'
import { Missao } from '../entities/Missao.js'
import { Olimpiada } from '../entities/Olimpiada.js'
import { Questao } from '../entities/Questao.js'
import { RelatoAluno } from '../entities/RelatoAluno.js'
import { RevokedToken } from '../entities/RevokedToken.js'
import { TentativaResposta } from '../entities/TentativaResposta.js'
import { User } from '../entities/User.js'
import { UsuarioMedalha } from '../entities/UsuarioMedalha.js'
import { UsuarioMissao } from '../entities/UsuarioMissao.js'

export const AppDataSource = new DataSource({
  type: 'better-sqlite3',
  database: env.DATABASE_PATH,
  entities: [Olimpiada, Questao, Cientista, RelatoAluno, Missao, User, RevokedToken, CuriosidadeDoDia, Medalha, TentativaResposta, UsuarioMedalha, UsuarioMissao, Feedback],
  synchronize: true,
})