import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Questao } from "./Questao.js";
import { User } from "./User.js";

@Entity("simulados")
export class Simulado {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 150 })
  titulo!: string;

  @Column({ type: "varchar", length: 40 })
  olimpiada!: string;

  @Column({ type: "varchar", length: 100 })
  tema!: string;

  @Column({ type: "varchar", length: 20, default: "MEDIO" })
  dificuldade!: "FACIL" | "MEDIO" | "DIFICIL";

  @Column({ type: "boolean", default: true })
  publicado!: boolean;

  @ManyToOne(() => User, (user) => user.simulados, {
    eager: true,
    onDelete: "CASCADE",
    nullable: false,
  })
  criador!: User;

  @OneToMany(() => Questao, (questao) => questao.simulado, {
    cascade: true,
  })
  questoes!: Questao[];

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;
}