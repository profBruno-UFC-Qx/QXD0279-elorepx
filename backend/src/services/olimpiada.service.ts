import { Like, type FindOptionsWhere } from 'typeorm';
import { AppDataSource } from "../database/data-source.js";
import { Olimpiada } from "../entities/Olimpiada.js";
import { AuthUser } from "../middlewares/auth.js";
import { ForbiddenError, NotFoundError } from "../shared/errors.js";


  const repo = () => AppDataSource.getRepository(Olimpiada)

  export interface OlimpiadaDto {
    nome: string
    descricao: string | null,
    detalhamento: string | null,
    site_oficial: string | null,
    rede_social: string | null,
    data_inscricao_inicio: string | null,
    data_inscricao_fim: string | null,
    data_prova: string | null,
  }

  function serializar(o: Olimpiada) {
    return {
      id: o.id,
      nome: o.nome,
      descricao: o.descricao,
      detalhamento: o.detalhamento,
      site_oficial: o.site_oficial,
      rede_social: o.rede_social,
      data_inscrica_inicio: o.data_inscricao_inicio,
      data_inscricao_fim: o.data_inscricao_fim,
      data_prova: o.data_prova,
    }
  }

  async function carregar(id: number) {
    const o = await repo().findOne({ where: { id } })
    if(!o) throw new NotFoundError('Olimpíada não encontrada')
    return o
  }

  async function garantirPosse(user: AuthUser) {
    if(user.role === 'admin') {
      return
    } else {
      throw new ForbiddenError('Você só pode alterar as questões que você criou')
    }
  }

  export const olimpiadaService = {
    async listar(f: { page: number; limit: number; search?: string; }, user: AuthUser,   
    ) {

      const where: FindOptionsWhere<Olimpiada> = {}
      if (f.search) where.nome = Like(`%${f.search}%`)
      
      const [rows, total] = await repo().findAndCount({
        where,
        order: { id: 'DESC' },
        skip: (f.page - 1) * f.limit,
        take: f.limit,
      })
      return {
        data: rows.map(serializar),
        meta: { page: f.page, limit: f.limit, total, totalPages: Math.max(1, Math.ceil(total / f.limit)) }
      }
    },
    // listar: () => repo().find({ order: { id: 'ASC' } }),

    async buscar(id: number) {
      return serializar(await carregar(id))
    },

    async criar(dto: OlimpiadaDto, user: AuthUser) {
        const o = await repo().save(
          repo().create({
            nome: dto.nome,
            descricao: dto.descricao ?? null,
            detalhamento: dto.detalhamento ?? null,
            site_oficial: dto.site_oficial ?? null,
            rede_social: dto.site_oficial ?? null,
            data_inscricao_inicio: dto.data_inscricao_inicio ?? null,
            data_inscricao_fim: dto.data_inscricao_fim ?? null,
            data_prova: dto.data_prova ?? null,
          }),
        )
        return serializar(await carregar(o.id))
      },

      async atualizar(id: number, dto: OlimpiadaDto, user: AuthUser) {
          const o = await carregar(id)
          garantirPosse(user)
          await repo().update(id, {
            nome: dto.nome,
            descricao: dto.descricao,
            detalhamento: dto.detalhamento,
            site_oficial: dto.site_oficial,
            rede_social: dto.site_oficial,
            data_inscricao_inicio: dto.data_inscricao_inicio,
            data_inscricao_fim: dto.data_inscricao_fim,
            data_prova: dto.data_prova
          })
          return serializar(await carregar(id))
        },
      
        async remover(id: number, user: AuthUser) {
          garantirPosse(user)
          await repo().delete(id)
        },
  }