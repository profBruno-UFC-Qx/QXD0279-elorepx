import type { ErrorRequestHandler } from 'express'
import { ConflictError, ForbiddenError, NotFoundError, UnauthorizedError, ValidationError } from '../shared/errors.js'

const traducoes = [
  [ValidationError, 400, 'VALIDATION_ERROR'],
  [UnauthorizedError, 401, 'UNAUTHORIZED'],
  [ForbiddenError, 403, 'FORBIDDEN'],
  [NotFoundError, 404, 'NOT_FOUND'],
  [ConflictError, 409, 'CONFLICT'],
] as const

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Corpo não é um JSON válido' } })
    return
  }
  const t = traducoes.find(([Classe]) => err instanceof Classe)
  if (t) {
    const [, status, code] = t
    res.status(status).json({ error: { code, message: err.message, details: err.details } })
    return
  }
  console.error(err)
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Erro interno' } })
}