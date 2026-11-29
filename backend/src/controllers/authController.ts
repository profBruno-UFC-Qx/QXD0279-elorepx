// backend/src/controllers/authController.ts
import { Response } from "express";
import { UserRole } from "../entities/User.js";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { AuthService } from "../services/authService.js";

const authService = new AuthService();

export class AuthController {
  async register(req: AuthenticatedRequest, res: Response) {
    const { nome, email, senha } = req.body ?? {};
    if (!nome || !email || !senha) {
      return res.status(400).json({ message: "nome, email e senha são obrigatórios" });
    }
    const result = await authService.register({ nome, email, senha });
    if ("error" in result && result.error) {
      return res.status(result.error.status).json({ message: result.error.message });
    }
    return res.status(201).json(result);
  }

  async login(req: AuthenticatedRequest, res: Response) {
    const { email, senha } = req.body ?? {};
    if (!email || !senha) {
      return res.status(400).json({ message: "email e senha são obrigatórios" });
    }
    const result = await authService.login({ email, senha });
    if ("error" in result && result.error) {
      return res.status(result.error.status).json({ message: result.error.message });
    }
    return res.status(200).json(result);
  }

  async logout(_req: AuthenticatedRequest, res: Response) {
    return res.status(200).json({ message: "Logout realizado com sucesso" });
  }

  async me(req: AuthenticatedRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: "Não autenticado" });
    const result = await authService.me(req.user.sub);
    if ("error" in result && result.error) {
      return res.status(result.error.status).json({ message: result.error.message });
    }
    return res.status(200).json(result);
  }

  async listUsers(_req: AuthenticatedRequest, res: Response) {
    const result = await authService.listUsers();
    return res.status(200).json(result);
  }

  async updateRole(req: AuthenticatedRequest, res: Response) {
    const id = Number(req.params.id);
    const { role } = req.body as { role?: UserRole };
    if (!Number.isInteger(id) || !role || !["ADMIN", "EDITOR", "USER"].includes(role)) {
      return res.status(400).json({ message: "ID ou role inválido" });
    }
    const result = await authService.updateRole(id, role);
    if ("error" in result && result.error) {
      return res.status(result.error.status).json({ message: result.error.message });
    }
    return res.status(200).json(result);
  }

  async updateUser(req: AuthenticatedRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: "Não autenticado" });
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "ID inválido" });
    }

    const result = await authService.updateUser(id, req.body ?? {}, {
      id: req.user.sub,
      role: req.user.role,
    });
    if ("error" in result && result.error) {
      return res.status(result.error.status).json({ message: result.error.message });
    }
    return res.status(200).json(result);
  }

  async deleteUser(req: AuthenticatedRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: "Não autenticado" });
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "ID inválido" });
    }

    const result = await authService.deleteUser(id, {
      id: req.user.sub,
      role: req.user.role,
    });
    if ("error" in result && result.error) {
      return res.status(result.error.status).json({ message: result.error.message });
    }
    return res.status(200).json(result);
  }
}