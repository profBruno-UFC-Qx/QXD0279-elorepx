import { FindOptionsWhere, Like } from 'typeorm'
import { AppDataSource } from '../database/data-source.js'
import { RelatoAluno } from '../entities/RelatoAluno.js'
import { AuthUser } from '../middlewares/auth.js'
import { ForbiddenError, NotFoundError } from '../shared/errors.js'

const repo = () => AppDataSource.getRepository(RelatoAluno)

  export interface RelatoDto {
    titulo: string
    nome_aluno: string | null | undefined,
    texto: string,
    fonte_url: string,
    fonte_nome: string,
    foto_url: string | null | undefined,
  }

  function serializar(r: RelatoAluno) {
    return {
      id: r.id,
      titulo: r.titulo,
      nome_aluno: r.nome_aluno,
      texto: r.texto,
      fonte_url: r.fonte_url,
      fonte_nome: r.fonte_nome,
      foto_url: r.foto_url
    }
  }

  async function carregar(id: number) {
    const o = await repo().findOne({ where: { id } })
    if(!o) throw new NotFoundError('Relato não encontrado')
    return o
  }

  async function garantirPosse(user: AuthUser) {
    if(user.role === 'admin') {
      return
    } else {
      throw new ForbiddenError('Você não pode alterar os relatos')
    }
  }

  export const relatoService = {
    async listar(f: { page: number; limit: number; search?: string; }, user: AuthUser,   
    ) {

      const where: FindOptionsWhere<RelatoAluno> = {}
      if (f.search) where.titulo = Like(`%${f.search}%`)
      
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

    async criar(dto: RelatoDto, user: AuthUser) {
        const r = await repo().save(
          repo().create({
            titulo: dto.titulo,
            nome_aluno: dto.nome_aluno ?? null,
            texto: dto.texto,
            fonte_url: dto.fonte_url,
            fonte_nome: dto.fonte_nome,
            foto_url: dto.foto_url ?? null
          }),
        )
        return serializar(await carregar(r.id))
      },

      async atualizar(id: number, dto: RelatoDto, user: AuthUser) {
          const r = await carregar(id)
          garantirPosse(user)
          await repo().update(id, {
            titulo: dto.titulo,
            nome_aluno: dto.nome_aluno ?? null,
            texto: dto.texto,
            fonte_url: dto.fonte_url,
            fonte_nome: dto.fonte_nome,
            foto_url: dto.foto_url ?? null
          })
          return serializar(await carregar(id))
        },
      
        async remover(id: number, user: AuthUser) {
          garantirPosse(user)
          await repo().delete(id)
        },
  }
