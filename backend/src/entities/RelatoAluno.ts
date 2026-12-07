import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity('relatos_alunos')
export class RelatoAluno {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ type: 'varchar' })
  titulo: string

  @Column({ name: 'nome_aluno', type: 'varchar', nullable: true })
  nome_aluno: string | null

  @Column({ type: 'text' })
  texto: string

  @Column({ name: 'fonte_url', type: 'varchar' })
  fonte_url: string

  @Column({ name: 'fonte_nome', type: 'varchar' })
  fonte_nome: string

  @Column({ name: 'foto_url', type: 'varchar', nullable: true })
  foto_url: string | null
}