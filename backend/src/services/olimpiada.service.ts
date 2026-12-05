  import { AppDataSource } from "../database/data-source.js";
import { Olimpiada } from "../entities/Olimpiada.js";

  const repo = () => AppDataSource.getRepository(Olimpiada)

  export const olimpiadaService = {
    listar: () => repo().find({ order: { id: 'ASC' } }),
  }