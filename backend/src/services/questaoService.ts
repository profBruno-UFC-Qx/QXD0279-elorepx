import { AppDataSource } from "../config/data-source.js";
import { Questao } from "../entities/Questao.js";
import { Simulado } from "../entities/Simulado.js";
import { UserRole } from "../entities/User.js";

export class QuestaoService {
  private questaoRepo = AppDataSource.getRepository(Questao);
  private simuladoRepo = AppDataSource.getRepository(Simulado);

  async listBySimulado(simuladoId: number, dificuldade?: string) {
    const simulado = await this.simuladoRepo.findOne({ where: { id: simuladoId } });
    if (!simulado) {
      return { error: { status: 404 as const, message: "Simulado pai não encontrado" } };
    }

    const qb = this.questaoRepo
      .createQueryBuilder("questao")
      .leftJoinAndSelect("questao.simulado", "simulado")
      .leftJoinAndSelect("questao.autor", "autor")
      .where("simulado.id = :simuladoId", { simuladoId });

    if (dificuldade && dificuldade.trim()) {
      qb.andWhere("UPPER(questao.dificuldade) = UPPER(:dificuldade)", {
        dificuldade: dificuldade.trim(),
      });
    }

    qb.orderBy("questao.id", "ASC");
    const questoes = await qb.getMany();
    return { questoes };
  }

  async create(
    simuladoId: number,
    input: {
      enunciado: string;
      alternativas: string[];
      respostaCorreta: string;
      dificuldade?: "FACIL" | "MEDIO" | "DIFICIL";
    },
    userId: number
  ) {
    const simulado = await this.simuladoRepo.findOne({ where: { id: simuladoId } });
    if (!simulado) {
      return { error: { status: 404 as const, message: "Simulado pai não encontrado" } };
    }

    const questao = this.questaoRepo.create({
      enunciado: input.enunciado.trim(),
      alternativas: input.alternativas,
      respostaCorreta: input.respostaCorreta.trim(),
      dificuldade: input.dificuldade || simulado.dificuldade,
      simulado,
      autor: { id: userId },
    });

    const saved = await this.questaoRepo.save(questao);
    return { questao: saved };
  }

  async update(
    id: number,
    patch: Partial<{
      enunciado: string;
      alternativas: string[];
      respostaCorreta: string;
      dificuldade: "FACIL" | "MEDIO" | "DIFICIL";
    }>,
    user: { id: number; role: UserRole }
  ) {
    const questao = await this.questaoRepo.findOne({
      where: { id },
      relations: { autor: true, simulado: true },
    });
    if (!questao) {
      return { error: { status: 404 as const, message: "Questão não encontrada" } };
    }

    const canEditAny = user.role === "ADMIN" || user.role === "EDITOR";
    if (!canEditAny && questao.autor.id !== user.id) {
      return {
        error: {
          status: 403 as const,
          message: "Usuário comum só pode editar as próprias questões",
        },
      };
    }

    if (patch.enunciado !== undefined) questao.enunciado = patch.enunciado.trim();
    if (patch.alternativas !== undefined) questao.alternativas = patch.alternativas;
    if (patch.respostaCorreta !== undefined)
      questao.respostaCorreta = patch.respostaCorreta.trim();
    if (patch.dificuldade !== undefined) questao.dificuldade = patch.dificuldade;

    const updated = await this.questaoRepo.save(questao);
    return { questao: updated };
  }

  async remove(id: number, user: { id: number; role: UserRole }) {
    const questao = await this.questaoRepo.findOne({
      where: { id },
      relations: { autor: true},
    });
    if (!questao) {
      return { error: { status: 404 as const, message: "Questão não encontrada" } };
    }

    const canDeleteAny = user.role === "ADMIN" || user.role === "EDITOR";
    if (!canDeleteAny && questao.autor.id !== user.id) {
      return {
        error: {
          status: 403 as const,
          message: "Usuário comum só pode excluir as próprias questões",
        },
      };
    }

    await this.questaoRepo.remove(questao);
    return { message: "Questão removida com sucesso" };
  }
}