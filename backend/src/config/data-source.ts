import fs from "node:fs";
import path from "node:path";
import "reflect-metadata";
import { DataSource } from "typeorm";
import { Questao } from "../entities/Questao.js";
import { Simulado } from "../entities/Simulado.js";
import { User } from "../entities/User.js";

const dbPath =
  process.env.SQLITE_PATH ||
  path.resolve(import.meta.dirname, "../../database/elorepx.sqlite");

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: dbPath,
  synchronize: true,
  logging: false,
  entities: [User, Simulado, Questao],
});