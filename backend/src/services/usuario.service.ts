import { FindOptionsWhere, Like } from 'typeorm'
import { AppDataSource } from '../database/data-source.js'
import { User, type Role } from '../entities/User.js'
import { AuthUser } from '../middlewares/auth.js'
import { ForbiddenError, NotFoundError } from '../shared/errors.js'

const repo = () => AppDataSource.getRepository(User)

  export interface UserDto {
    email: string,
    nickname: string,
    password: string,
    role: string,
    xp: number,
    nivel_narrativo: string,
    ultima_atividade: string,
    sequencia_dias: string,
  }

  function serializar(u: User) {
    return {
      email: u.email,
      nickname: u.nickname,
      password: u.passwordHash,
      role: u.role,
      xp: u.xp,
      nivel_narrativo: u.nivelNarrativo,
      ultima_atividade: u.ultimaAtividade,
      sequencia_dias: u.sequenciaDias,
    }
  }

export const usuarioService = {
  async listar(f: { page: number; limit: number; search?: string; }, user: AuthUser, ) {
    const where: FindOptionsWhere<User> = {}
    if (f.search) where.email = Like(`%${f.search}%`)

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

  async updateRole(id: number, role: Role, actorId: number) {
    const user = await repo().findOneBy({ id })
    if (!user) throw new NotFoundError('Usuário não encontrado')

    if (user.id === actorId && role !== 'admin') {
      throw new ForbiddenError('Você não pode remover o seu próprio papel de administrador')
    }
    user.role = role
    return serializar(await repo().save(user))
  },

  async remove(id: number, actorId: number) {
    if (id === actorId) throw new ForbiddenError('Você não pode excluir a sua própria conta por aqui')
    const user = await repo().findOneBy({ id })
    if (!user) throw new NotFoundError('Usuário não encontrado')
    await repo().remove(user)
  },
}
