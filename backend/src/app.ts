import cors from 'cors'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import swaggerUi from 'swagger-ui-express'
import { parse as parseYaml } from 'yaml'
import { env } from './config/env.js'
import { errorHandler } from './middlewares/error-handler.js'
import { notFound } from './middlewares/not-found.js'
import { apiRouter } from './routes/index.js'

export const app = express()
app.use(cors({ origin: env.CORS_ORIGIN }))
app.use(express.json())

const spec = parseYaml(fs.readFileSync(path.join(process.cwd(), 'openapi.yaml'), 'utf8'))
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec))

app.use('/api', apiRouter)
app.use(notFound)      
app.use(errorHandler) 