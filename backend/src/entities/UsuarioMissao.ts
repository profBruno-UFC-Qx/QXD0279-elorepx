import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from 'typeorm'
import { Missao } from './Missao.js'
import { User } from './User.js'

@Entity('usuario_missoes')
export class UsuarioMissao {
  @PrimaryColumn({ name: 'user_id', type: 'integer' })
  userId: number

  @PrimaryColumn({ name: 'missao_id', type: 'integer' })
  missaoId: number

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>

  @ManyToOne(() => Missao, (m) => m.progressos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'missao_id' })
  missao: Relation<Missao>

  @Column({ type: 'integer', default: 0 })
  progresso: number

  @Column({ type: 'boolean', default: false })
  concluida: boolean
}
