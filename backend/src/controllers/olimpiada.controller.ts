import type { Request, Response } from "express";
import { olimpiadaService } from "../services/olimpiada.service.js";

export const olimpiadaController = {
  async listar(_req: Request, res: Response) {
    res.json({ data: await olimpiadaService.listar() })
  },
}