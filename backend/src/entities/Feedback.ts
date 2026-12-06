import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm'
import { User } from './User.js'

@Entity('feedbacks')
export class Feedback {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ name: 'user_id', type: 'integer', nullable: true })
  userId: number | null

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>

  @Column({ type: 'text' })
  mensagem: string

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date
}