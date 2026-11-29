import { AppDataSource } from "../config/data-source.js";
import { Simulado } from "../entities/Simulado.js";
import { UserRole } from "../entities/User.js";

export interface ListSimuladosParams {
  page?: number;
  limit?: number;
  olimpiada?: string;
  tema?: string;
  dificuldade?: string;
  apenasMeus?: boolean;
  userId?: number;
}

export class SimuladoService {
  private repo = AppDataSource.getRepository(Simulado);

  async list(params: ListSimuladosParams) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(params.limit) || 6));

    const qb = this.repo
      .createQueryBuilder("simulado")
      .leftJoinAndSelect("simulado.criador", "criador")
      .leftJoinAndSelect("simulado.questoes", "questao");

    if (params.olimpiada && params.olimpiada.trim()) {
      qb.andWhere("LOWER(simulado.olimpiada) = LOWER(:olimpiada)", {
        olimpiada: params.olimpiada.trim(),
      });
    }

    if (params.tema && params.tema.trim()) {
      qb.andWhere("LOWER(simulado.tema) LIKE LOWER(:tema)", {
        tema: `%${params.tema.trim()}%`,
      });
    }

    if (params.dificuldade && params.dificuldade.trim()) {
      qb.andWhere("UPPER(simulado.dificuldade) = UPPER(:dificuldade)", {
        dificuldade: params.dificuldade.trim(),
      });
    }

    if (params.apenasMeus && params.userId) {
      qb.andWhere("criador.id = :userId", { userId: params.userId });
    }

    qb.orderBy("simulado.id", "DESC")
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async findById(id: number) {
    const simulado = await this.repo.findOne({
      where: { id },
      relations: { criador: true, questoes: true},
    });

    if (!simulado) {
      return { error: { status: 404 as const, message: "Simulado não encontrado" } };
    }

    return { simulado };
  }

  async create(
    input: {
      titulo: string;
      olimpiada: string;
      tema: string;
      dificuldade?: "FACIL" | "MEDIO" | "DIFICIL";
      publicado?: boolean;
    },
    userId: number
  ) {
    const simulado = this.repo.create({
      titulo: input.titulo.trim(),
      olimpiada: input.olimpiada.trim().toUpperCase(),
      tema: input.tema.trim(),
      dificuldade: input.dificuldade || "MEDIO",
      publicado: input.publicado ?? true,
      criador: { id: userId },
    });

    const saved = await this.repo.save(simulado);
    const full = await this.repo.findOne({
      where: { id: saved.id },
      relations: {criador: true, questoes: true},
    });

    return { simulado: full };
  }

  async update(
    id: number,
    patch: Partial<{
      titulo: string;
      olimpiada: string;
      tema: string;
      dificuldade: "FACIL" | "MEDIO" | "DIFICIL";
      publicado: boolean;
    }>,
    user: { id: number; role: UserRole }
  ) {
    const simulado = await this.repo.findOne({
      where: { id },
      relations: { criador: true},
    });

    if (!simulado) {
      return { error: { status: 404 as const, message: "Simulado não encontrado" } };
    }

    const canEditAny = user.role === "ADMIN" || user.role === "EDITOR";
    if (!canEditAny && simulado.criador.id !== user.id) {
      return {
        error: {
          status: 403 as const,
          message: "Usuário comum só pode editar os próprios simulados",
        },
      };
    }

    if (patch.titulo !== undefined) simulado.titulo = patch.titulo.trim();
    if (patch.olimpiada !== undefined) simulado.olimpiada = patch.olimpiada.trim().toUpperCase();
    if (patch.tema !== undefined) simulado.tema = patch.tema.trim();
    if (patch.dificuldade !== undefined) simulado.dificuldade = patch.dificuldade;
    if (patch.publicado !== undefined) simulado.publicado = patch.publicado;

    const updated = await this.repo.save(simulado);
    return { simulado: updated };
  }

  async remove(id: number, user: { id: number; role: UserRole }) {
    const simulado = await this.repo.findOne({
      where: { id },
      relations: { criador: true },
    });

    if (!simulado) {
      return { error: { status: 404 as const, message: "Simulado não encontrado" } };
    }

    const canDeleteAny = user.role === "ADMIN" || user.role === "EDITOR";
    if (!canDeleteAny && simulado.criador.id !== user.id) {
      return {
        error: {
          status: 403 as const,
          message: "Usuário comum só pode excluir os próprios simulados",
        },
      };
    }

    await this.repo.remove(simulado);
    return { message: "Simulado removido com sucesso" };
  }
}