import { app } from './app.js'
import { env } from './config/env.js'
import { AppDataSource } from './database/data-source.js'
import { runSeed } from './database/seed.js'


await AppDataSource.initialize()
await runSeed();

app.listen(env.PORT, () => {
  console.log(`API em http://localhost:${env.PORT}`)
})