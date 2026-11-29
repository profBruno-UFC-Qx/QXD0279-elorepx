import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Questao } from "./Questao.js";
import { Simulado } from "./Simulado.js";

export type UserRole = 'ADMIN' | 'EDITOR' | 'USER'

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 120 })
  nome!: string;

  @Column({ unique: true, length: 160 })
  email!: string;

  @Column({ select: false })
  senhaHash!: string;

  @Column({ type: "varchar", length: 20, default: "USER" })
  role!: UserRole;

  @Column({ default: 0 })
  xp!: number;

  @OneToMany(() => Simulado, (simulado) => simulado.criador)
  simulados!: Simulado[];

  @OneToMany(() => Questao, (questao) => questao.autor)
  questoes!: Questao[];

  @CreateDateColumn()
  criadoEm!: Date;
}