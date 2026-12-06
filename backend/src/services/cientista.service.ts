import { FindOptionsWhere, Like } from 'typeorm'
import { AppDataSource } from '../database/data-source.js'
import { Cientista } from '../entities/Cientista.js'
import { AuthUser } from '../middlewares/auth.js'
import { ForbiddenError, NotFoundError } from '../shared/errors.js'

const repo = () => AppDataSource.getRepository(Cientista)

  export interface CientistaDto {
    nome: string
    biografia: string,
    foto_url: string | null,
    fonte_url: string | null,
    fonte_licenca: string | null,
    importado_em: string,
  }

  function serializar(c: Cientista) {
    return {
      id: c.id,
      biografia: c.biografia,
      foto_url: c.foto_url,
      fonte_url: c.fonte_url,
      fonte_licenca: c.fonte_licenca,
      importado_em: c.importado_em,
    }
  }

  async function carregar(id: number) {
    const c = await repo().findOne({ where: { id } })
    if(!c) throw new NotFoundError('Cientista não encontrado')
    return c
  }

  async function garantirPosse(user: AuthUser) {
    if(user.role === 'admin') {
      return
    } else {
      throw new ForbiddenError('Você não pode alterar os cientistas')
    }
  }

  export const cientistaService = {
    async listar(f: { page: number; limit: number; search?: string; }, user: AuthUser  
    ) {

      const where: FindOptionsWhere<Cientista> = {}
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

    async buscar(id: number) {
      return serializar(await carregar(id))
    },

    async criar(dto: CientistaDto, user: AuthUser) {
        const r = await repo().save(
          repo().create({
            nome: dto.nome,
            biografia: dto.biografia,
            foto_url: dto.foto_url ?? null,
            fonte_url: dto.fonte_url ?? null,
            fonte_licenca: dto.fonte_licenca ?? null,
            importado_em: dto.importado_em,
          }),
        )
        return serializar(await carregar(r.id))
      },

      async atualizar(id: number, dto: CientistaDto, user: AuthUser) {
          const r = await carregar(id)
          garantirPosse(user)
          await repo().update(id, {
            nome: dto.nome,
            biografia: dto.biografia,
            foto_url: dto.foto_url ?? null,
            fonte_url: dto.fonte_url ?? null,
            fonte_licenca: dto.fonte_licenca ?? null,
            importado_em: dto.importado_em,
          })
          return serializar(await carregar(id))
        },
      
        async remover(id: number, user: AuthUser) {
          garantirPosse(user)
          await repo().delete(id)
        },
  }
