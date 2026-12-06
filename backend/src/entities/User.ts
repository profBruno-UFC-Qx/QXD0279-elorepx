import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm'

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

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date
}