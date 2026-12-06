import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { randomUUID } from 'node:crypto'
import { env } from '../config/env.js'
import { AppDataSource } from '../database/data-source.js'
import { RevokedToken } from '../entities/RevokedToken.js'
import { User } from '../entities/User.js'
import { AuthUser } from '../middlewares/auth.js'
import { ConflictError, NotFoundError, UnauthorizedError } from '../shared/errors.js'

const repo = () => AppDataSource.getRepository(User)

function publico(u: User) {
  return { id: u.id, email: u.email, nickname: u.nickname, role: u.role }
}

function gerarToken(user: User) {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: String(user.id),
    jwtid: randomUUID(),
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  })
}

export const authService = {
  async register(dto: { email: string; password: string; nickname: string }) {
    const email = dto.email.toLowerCase()
    if (await repo().existsBy({ email })) throw new ConflictError('Já existe uma conta com este e-mail')
    if (await repo().existsBy({ nickname: dto.nickname })) throw new ConflictError('Este apelido já está em uso')

    const user = await repo().save(
      repo().create({ email, nickname: dto.nickname, role: 'aluno', passwordHash: await bcrypt.hash(dto.password, 10) }),
    )
    return { token: gerarToken(user), user: publico(user) }
  },

  async login(dto: { email: string; password: string }) {
    const user = await repo().findOneBy({ email: dto.email.toLowerCase() })
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedError('E-mail ou senha inválidos')
    }
    return { token: gerarToken(user), user: publico(user) }
  },

  async me(userId: number) {
    const user = await repo().findOneBy({ id: userId })
    if (!user) throw new NotFoundError('Usuário não encontrado')
    return publico(user)
  },

  async logout(auth: AuthUser) {
  const tokens = AppDataSource.getRepository(RevokedToken)
  await tokens.save({ jti: auth.jti, expiresAt: auth.exp })
  await tokens.createQueryBuilder().delete().where('expires_at < :agora', { agora: Math.floor(Date.now() / 1000) }).execute()
},
}