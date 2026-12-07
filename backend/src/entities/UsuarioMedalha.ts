import { CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from 'typeorm'
import { Medalha } from './Medalha.js'
import { User } from './User.js'

@Entity('usuario_medalhas')
export class UsuarioMedalha {
  @PrimaryColumn({ name: 'user_id', type: 'integer' })
  userId: number

  @PrimaryColumn({ name: 'medalha_id', type: 'integer' })
  medalhaId: number

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>

  @ManyToOne(() => Medalha, (m) => m.conquistas, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'medalha_id' })
  medalha: Relation<Medalha>

  @CreateDateColumn({ name: 'conquistada_em' })
  conquistadaEm: Date
}
