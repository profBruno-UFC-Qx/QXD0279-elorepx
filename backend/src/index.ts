import dotenv from "dotenv";
import "reflect-metadata";
dotenv.config();

import cors from "cors";
import express from "express";
import { AppDataSource } from "./config/data-source.js";
import { seedDatabase } from "./config/seed.js";
import authRoutes from "./routes/auth.routes.js";
import conteudoRoutes from "./routes/conteudo.routes.js";
import simuladosRoutes from "./routes/simulados.routes.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    database: AppDataSource.isInitialized ? "connected" : "disconnected",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/simulados", simuladosRoutes);

AppDataSource.initialize()
  .then(async () => {
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Backend Elorepx rodando em http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Falha ao inicializar SQLite:", error);
    process.exit(1);
  });

app.use("/api/conteudo", conteudoRoutes);
