import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../config/data-source.js";
import { User, UserRole } from "../entities/User.js";

export class AuthService {
  private userRepo = AppDataSource.getRepository(User);

  async register(input: { nome: string; email: string; senha: string }) {
    const emailNormalizado = input.email.trim().toLowerCase();
    const existente = await this.userRepo.findOne({ where: { email: emailNormalizado } });
    if (existente) {
      return { error: { status: 409 as const, message: "E-mail já cadastrado" } };
    }

    const senhaHash = await bcrypt.hash(input.senha, 10);
    // Novo cadastro público sempre entra como USER (papel comum)
    const user = this.userRepo.create({
      nome: input.nome.trim(),
      email: emailNormalizado,
      senhaHash,
      role: "USER",
      xp: 0,
    });

    const salvo = await this.userRepo.save(user);
    return this.buildAuthResponse(salvo);
  }

  async login(input: { email: string; senha: string }) {
    const emailNormalizado = input.email.trim().toLowerCase();
    const user = await this.userRepo
      .createQueryBuilder("user")
      .addSelect("user.senhaHash")
      .where("user.email = :email", { email: emailNormalizado })
      .getOne();

    if (!user) {
      return { error: { status: 401 as const, message: "Credenciais inválidas" } };
    }

    const senhaValida = await bcrypt.compare(input.senha, user.senhaHash);
    if (!senhaValida) {
      return { error: { status: 401 as const, message: "Credenciais inválidas" } };
    }

    return this.buildAuthResponse(user);
  }

  async me(userId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      return { error: { status: 404 as const, message: "Usuário não encontrado" } };
    }
    return {
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role,
        xp: user.xp,
      },
    };
  }

  async listUsers() {
    const users = await this.userRepo.find({
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        xp: true,
        criadoEm: true,
      },
      order: { id: "ASC" },
    });
    return { users };
  }

  async updateRole(targetUserId: number, role: UserRole) {
    const user = await this.userRepo.findOne({ where: { id: targetUserId } });
    if (!user) {
      return { error: { status: 404 as const, message: "Usuário não encontrado" } };
    }
    user.role = role;
    await this.userRepo.save(user);
    return {
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role,
        xp: user.xp,
      },
    };
  }

  private buildAuthResponse(user: User) {
    const secret = process.env.JWT_SECRET || "elorepx-dev-secret";
    const payload = {
      sub: user.id,
      email: user.email,
      nome: user.nome,
      role: user.role,
    };
    const token = jwt.sign(payload, secret, { expiresIn: "24h" });

    return {
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role,
        xp: user.xp,
      },
    };
  }

  async updateUser(
    targetUserId: number,
    patch: { nome?: string; email?: string; senha?: string; role?: UserRole },
    requester: { id: number; role: UserRole }
  ) {
    if (requester.role !== "ADMIN" && requester.id !== targetUserId) {
      return {
        error: {
          status: 403 as const,
          message: "Você só pode editar os seus próprios dados",
        },
      };
    }

    const user = await this.userRepo.findOne({ where: { id: targetUserId } });
    if (!user) {
      return { error: { status: 404 as const, message: "Usuário não encontrado" } };
    }

    if (patch.nome !== undefined && patch.nome.trim()) {
      user.nome = patch.nome.trim();
    }

    if (patch.email !== undefined && patch.email.trim()) {
      const novoEmail = patch.email.trim().toLowerCase();
      if (novoEmail !== user.email) {
        const emUso = await this.userRepo.findOne({ where: { email: novoEmail } });
        if (emUso) {
          return { error: { status: 409 as const, message: "E-mail já está em uso" } };
        }
        user.email = novoEmail;
      }
    }

    if (patch.senha !== undefined && patch.senha.trim()) {
      user.senhaHash = await bcrypt.hash(patch.senha, 10);
    }

    if (patch.role !== undefined && requester.role === "ADMIN") {
      user.role = patch.role;
    }

    const salvo = await this.userRepo.save(user);
    return {
      user: {
        id: salvo.id,
        nome: salvo.nome,
        email: salvo.email,
        role: salvo.role,
        xp: salvo.xp,
      },
    };
  }

  async deleteUser(
    targetUserId: number,
    requester: { id: number; role: UserRole }
  ) {
    if (requester.role !== "ADMIN" && requester.id !== targetUserId) {
      return {
        error: {
          status: 403 as const,
          message: "Você só pode excluir a sua própria conta",
        },
      };
    }

    const user = await this.userRepo.findOne({ where: { id: targetUserId } });
    if (!user) {
      return { error: { status: 404 as const, message: "Usuário não encontrado" } };
    }

    await this.userRepo.remove(user);
    return { message: "Usuário removido com sucesso" };
  }
}