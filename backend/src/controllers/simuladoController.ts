import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { QuestaoService } from "../services/questaoService.js";
import { SimuladoService } from "../services/simuladoService.js";

const simuladoService = new SimuladoService();
const questaoService = new QuestaoService();

export class SimuladoController {
  async list(req: AuthenticatedRequest, res: Response) {
    try {
      const { page, limit, olimpiada, tema, dificuldade, apenasMeus } = req.query;
      const result = await simuladoService.list({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        olimpiada: typeof olimpiada === "string" ? olimpiada : undefined,
        tema: typeof tema === "string" ? tema : undefined,
        dificuldade: typeof dificuldade === "string" ? dificuldade : undefined,
        apenasMeus: apenasMeus === "true",
        userId: req.user?.sub,
      });
      return res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao listar simulados:", error);
      return res.status(500).json({ message: "Erro interno ao listar simulados" });
    }
  }

  async findById(req: AuthenticatedRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      const result = await simuladoService.findById(id);
      if ("error" in result && result.error) {
        return res.status(result.error.status).json({ message: result.error.message });
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao buscar simulado:", error);
      return res.status(500).json({ message: "Erro interno ao buscar simulado" });
    }
  }

  async create(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      const { titulo, olimpiada, tema, dificuldade, publicado } = req.body ?? {};
      if (!titulo || !olimpiada || !tema) {
        return res
          .status(400)
          .json({ message: "titulo, olimpiada e tema são obrigatórios" });
      }

      const result = await simuladoService.create(
        { titulo, olimpiada, tema, dificuldade, publicado },
        req.user.sub
      );
      return res.status(201).json(result);
    } catch (error) {
      console.error("Erro ao criar simulado:", error);
      return res.status(500).json({ message: "Erro interno ao criar simulado" });
    }
  }

  async update(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      const result = await simuladoService.update(id, req.body ?? {}, {
        id: req.user.sub,
        role: req.user.role,
      });

      if ("error" in result && result.error) {
        return res.status(result.error.status).json({ message: result.error.message });
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao atualizar simulado:", error);
      return res.status(500).json({ message: "Erro interno ao atualizar simulado" });
    }
  }

  async remove(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      const result = await simuladoService.remove(id, {
        id: req.user.sub,
        role: req.user.role,
      });

      if ("error" in result && result.error) {
        return res.status(result.error.status).json({ message: result.error.message });
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao remover simulado:", error);
      return res.status(500).json({ message: "Erro interno ao remover simulado" });
    }
  }

  async listQuestoes(req: AuthenticatedRequest, res: Response) {
    try {
      const simuladoId = Number(req.params.simuladoId);
      if (!Number.isInteger(simuladoId)) {
        return res.status(400).json({ message: "ID de simulado inválido" });
      }

      const dificuldade =
        typeof req.query.dificuldade === "string" ? req.query.dificuldade : undefined;
      const result = await questaoService.listBySimulado(simuladoId, dificuldade);

      if ("error" in result && result.error) {
        return res.status(result.error.status).json({ message: result.error.message });
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao listar questões:", error);
      return res.status(500).json({ message: "Erro interno ao listar questões" });
    }
  }

  async createQuestao(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      const simuladoId = Number(req.params.simuladoId);
      const { enunciado, alternativas, respostaCorreta, dificuldade } = req.body ?? {};
      if (
        !Number.isInteger(simuladoId) ||
        !enunciado ||
        !Array.isArray(alternativas) ||
        !respostaCorreta
      ) {
        return res.status(400).json({
          message:
            "simuladoId válido, enunciado, alternativas (array) e respostaCorreta são obrigatórios",
        });
      }

      const result = await questaoService.create(
        simuladoId,
        { enunciado, alternativas, respostaCorreta, dificuldade },
        req.user.sub
      );

      if ("error" in result && result.error) {
        return res.status(result.error.status).json({ message: result.error.message });
      }

      return res.status(201).json(result);
    } catch (error) {
      console.error("Erro ao criar questão:", error);
      return res.status(500).json({ message: "Erro interno ao criar questão" });
    }
  }

  async updateQuestao(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      const result = await questaoService.update(id, req.body ?? {}, {
        id: req.user.sub,
        role: req.user.role,
      });

      if ("error" in result && result.error) {
        return res.status(result.error.status).json({ message: result.error.message });
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao atualizar questão:", error);
      return res.status(500).json({ message: "Erro interno ao atualizar questão" });
    }
  }

  async removeQuestao(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ message: "ID inválido" });
      }

      const result = await questaoService.remove(id, {
        id: req.user.sub,
        role: req.user.role,
      });

      if ("error" in result && result.error) {
        return res.status(result.error.status).json({ message: result.error.message });
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao remover questão:", error);
      return res.status(500).json({ message: "Erro interno ao remover questão" });
    }
  }
}