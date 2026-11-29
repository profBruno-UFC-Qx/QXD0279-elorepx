import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { UserRole } from "../entities/User.js";

export interface AuthTokenPayload {
  sub: number;
  email: string;
  nome: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthTokenPayload;
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token de autenticação não enviado" });
  }

  const token = authHeader.slice(7).trim();
  const secret = process.env.JWT_SECRET || "elorepx-dev-secret";

  try {
    const decoded = jwt.verify(token, secret) as unknown as AuthTokenPayload;
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: "Token inválido ou expirado" });
  }
}

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Não autenticado" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Acesso negado para este papel" });
    }
    return next();
  };
}