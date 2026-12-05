import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm'
import { Questao } from './Questao.js'

@Entity('olimpiadas')
export class Olimpiada {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ type: 'varchar' })
  nome: string

  @Column({ type: 'text', nullable: true })
  descricao: string | null

  @Column({ type: 'text', nullable: true })
  detalhamento: string | null

  @Column({ name: 'site_oficial', type: 'varchar', nullable: true })
  site_oficial: string | null

  @Column({ name: 'rede_social', type: 'varchar', nullable: true })
  rede_social: string | null

  @Column({ name: 'data_inscricao_inicio', type: 'date', nullable: true })
  data_inscricao_inicio: string | null

  @Column({ name: 'data_inscricao_fim', type: 'date', nullable: true })
  data_inscricao_fim: string | null

  @Column({ name: 'data_prova', type: 'date', nullable: true })
  data_prova: string | null

  @OneToMany(() => Questao, (q) => q.olimpiada)
  questoes: Relation<Questao[]>
}