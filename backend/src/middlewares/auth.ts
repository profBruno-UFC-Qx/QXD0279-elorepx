import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { AppDataSource } from '../database/data-source.js'
import { RevokedToken } from '../entities/RevokedToken.js'
import { User, type Role } from '../entities/User.js'
import { ForbiddenError, UnauthorizedError } from '../shared/errors.js'

export interface AuthUser {
  id: number
  role: Role
  jti: string
  exp: number
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) throw new UnauthorizedError('Token de autenticação ausente')

  let payload: jwt.JwtPayload
  try {
    payload = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload
  } catch {
    throw new UnauthorizedError('Token inválido ou expirado')
  }

  if (await AppDataSource.getRepository(RevokedToken).existsBy({ jti: payload.jti })) {
    throw new UnauthorizedError('Sessão encerrada. Faça login novamente.')
  }

  const user = await AppDataSource.getRepository(User).findOneBy({ id: Number(payload.sub) })
  if (!user) throw new UnauthorizedError('Usuário não existe mais')

  req.user = { id: user.id, role: user.role, jti: payload.jti!, exp: payload.exp! }
  next()
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) throw new ForbiddenError('Você não tem permissão para esta ação')
    next()
  }
}

export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.headers.authorization) return next()
  await authenticate(req, res, next)
}