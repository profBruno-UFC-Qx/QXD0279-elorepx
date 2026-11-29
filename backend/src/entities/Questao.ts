import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Simulado } from "./Simulado.js";
import { User } from "./User.js";

@Entity("questoes")
export class Questao {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("text")
  enunciado!: string;

  @Column("simple-json")
  alternativas!: string[];

  @Column({ length: 120 })
  respostaCorreta!: string;

  @Column({ length: 20, default: "MEDIO" })
  dificuldade!: "FACIL" | "MEDIO" | "DIFICIL";

  @ManyToOne(() => Simulado, (simulado) => simulado.questoes, {
    onDelete: "CASCADE",
    nullable: false,
  })
  simulado!: Simulado;

  @ManyToOne(() => User, (user) => user.questoes, {
    eager: true,
    onDelete: "CASCADE",
    nullable: false,
  })
  autor!: User;

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;
}