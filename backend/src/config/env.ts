import { z } from 'zod'

try {
  process.loadEnvFile()
} catch {
  
}

const envSchema = z.object ({
  PORT: z.coerce.number().int().default(3333),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_PATH: z.string().default('./data/elorepx.sqlite'),
  JWT_SECRET: z.string().min(16, 'JWT_SCRET precisa ter no mínimo 16 caracteres'),
  JWT_EXPIRES_IN: z.string().default('2h'),
})

export const env = envSchema.parse(process.env)