import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm'
import { Questao } from './Questao.js'
import { User } from './User.js'

@Entity('tentativas_resposta')
export class TentativaResposta {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ name: 'user_id', type: 'integer' })
  userId: number

  @ManyToOne(() => User, (u) => u.tentativas, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>

  @Column({ name: 'questao_id', type: 'integer' })
  questaoId: number

  @ManyToOne(() => Questao, (q) => q.tentativas, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'questao_id' })
  questao: Relation<Questao>

  @Column({ name: 'resposta_dada', type: 'varchar' })
  respostaDada: string

  @Column({ type: 'boolean' })
  correta: boolean

  @CreateDateColumn({ name: 'respondida_em' })
  respondidaEm: Date
}
