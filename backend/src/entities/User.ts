import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, Relation } from 'typeorm'
import { TentativaResposta } from './TentativaResposta.js'

export type Role = 'aluno' | 'professor' | 'admin'
export const ROLES: Role[] = ['aluno', 'professor', 'admin']
 
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ type: 'varchar', unique: true })
  email: string

  @Column({ type: 'varchar', unique: true })
  nickname: string

  @Column({ name: 'password_hash', type: 'varchar' })
  passwordHash: string

  @Column({ type: 'varchar', default: 'aluno' })
  role: Role

  @Column({ type: 'integer', default: 0 })
  xp: number

  @Column({ name: 'nivel_narrativo', type: 'varchar', default: 'Aspirante' })
  nivelNarrativo: string

  @Column({ name: 'ultima_atividade', type: 'varchar', nullable: true })
  ultimaAtividade: string | null

  @Column({ name: 'sequencia_dias', type: 'varchar', default: 0 })
  sequenciaDias: number

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @OneToMany(() => TentativaResposta, (t) => t.user)
  tentativas: Relation<TentativaResposta[]>
}