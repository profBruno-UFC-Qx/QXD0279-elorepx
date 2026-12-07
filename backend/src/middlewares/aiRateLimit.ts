import rateLimit, { ipKeyGenerator } from 'express-rate-limit'

export const aiRateLimit = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 30,
  keyGenerator: (req) => {
    if (req.user) return `user:${req.user.id}`
    return req.ip ? ipKeyGenerator(req.ip) : 'anonimo'
  },
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Limite diário de uso de IA atingido. Tente novamente amanhã.' },
})
