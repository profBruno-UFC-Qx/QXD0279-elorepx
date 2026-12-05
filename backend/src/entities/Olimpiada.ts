import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity('Olimpiadas')
export class Olimpiada {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ type: 'varchar' })
  nome: string

  @Column({ type: 'text', nullable: true })
  descricao: string | null
}

