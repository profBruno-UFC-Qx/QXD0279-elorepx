import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm'
import { UsuarioMedalha } from './UsuarioMedalha.js'

@Entity('medalhas')
export class Medalha {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ type: 'varchar', unique: true })
  codigo: string

  @Column({ type: 'varchar' })
  nome: string

  @Column({ type: 'text', nullable: true })
  descricao: string | null

  @OneToMany(() => UsuarioMedalha, (um) => um.medalha)
  conquistas: Relation<UsuarioMedalha[]>
}
