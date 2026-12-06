import { Column, Entity, OneToMany, PrimaryGeneratedColumn, Relation } from 'typeorm'
import { UsuarioMissao } from './UsuarioMissao.js'

export interface MetaMissao {
  quantidade: number
  assunto?: string | null
}

@Entity('missoes')
export class Missao {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ type: 'varchar' })
  titulo: string

  @Column({ type: 'text' })
  descricao: string

  @Column({ type: 'simple-json' })
  meta: MetaMissao

  @Column({ type: 'integer', default: 0 })
  ordem: number

  @OneToMany(() => UsuarioMissao, (um) => um.missao)
  progressos: Relation<UsuarioMissao[]>
}