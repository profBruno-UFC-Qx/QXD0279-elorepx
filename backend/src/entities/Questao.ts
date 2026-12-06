import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Olimpiada } from './Olimpiada.js';
import { TentativaResposta } from './TentativaResposta.js';
import { User } from './User.js';

export type NivelDificuldade = 'facil' | 'medio' | 'dificil'
export interface Alternativa { id: string; texto: string }

export const NIVEIS_DIFICULDADE: NivelDificuldade[] = ['facil', 'medio', 'dificil']

@Entity('questoes')
export class Questao {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ name: 'olimpiada_id', type: 'integer', nullable: true })
  olimpiadaId: number | null

  @ManyToOne(() => Olimpiada, (o) => o.questoes, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'olimpiada_id' })
  olimpiada: Relation<Olimpiada> | null

  @Column({ type: 'varchar' })
  assunto: string

  @Column({ name: 'nivel_dificuldade', type: 'varchar' })
  nivelDificuldade: NivelDificuldade

  @Column({ type: 'text' })
  enunciado: string

  @Column({ type: 'simple-json' })
  alternativas: Alternativa[]

  @Column({ name: 'resposta_correta', type: 'varchar' })
  respostaCorreta: string

  @Column({ name: 'imagem_url', type: 'varchar', nullable: true })
  imagemUrl: string | null

  @Column({ name: 'imagem_alt', type: 'varchar', nullable: true })
  imagemAlt: string | null

  @Column({ name: 'autor_id', type: 'integer', nullable: true })
  autorId: number | null

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'autor_id' })
  autor: Relation<User> | null

  @OneToMany(() => TentativaResposta, (t) => t.questao)
  tentativas: Relation<TentativaResposta[]>
}