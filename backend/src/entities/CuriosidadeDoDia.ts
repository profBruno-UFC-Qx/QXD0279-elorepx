import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity('curiosidade_do_dia')
export class CuriosidadeDoDia {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ type: 'varchar', unique: true })
  data: string

  @Column({ type: 'varchar' })
  tema: string

  @Column({ type: 'text' })
  texto: string
}
