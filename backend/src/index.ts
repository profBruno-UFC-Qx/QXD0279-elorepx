import { app } from './App.js'
import { env } from './config/env.js'
import { AppDataSource } from './database/data-source.js'

await AppDataSource.initialize()

app.listen(env.PORT, () => {
  console.log(`API em http://localhost:${env.PORT}`)
})