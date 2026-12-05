import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity('cientistas')
export class Cientista {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ type: 'varchar' })
  nome: string

  @Column({ type: 'text' })
  biografia: string

  @Column({ name: 'foto_url', type: 'varchar', nullable: true })
  foto_url: string | null

  @Column({ name: 'fonte_url', type: 'varchar', nullable: true })
  fonte_url: string | null

  @Column({ name: 'fonte_licenca', type: 'varchar', nullable: true, default: 'CC BY-SA 4.0' })
  fonte_licenca: string | null

  @CreateDateColumn({ name: 'importado_em' })
  importado_em: Date
}