import bcrypt from "bcryptjs";
import { Questao } from "../entities/Questao.js";
import { Simulado } from "../entities/Simulado.js";
import { User } from "../entities/User.js";
import { AppDataSource } from "./data-source.js";

export async function seedDatabase() {
  const userRepo = AppDataSource.getRepository(User);
  const simuladoRepo = AppDataSource.getRepository(Simulado);
  const questaoRepo = AppDataSource.getRepository(Questao);

  const contasIniciais = [
    {
      nome: "Administrador Elorepx",
      email: "admin@elorepx.edu.br",
      senha: "Admin@123",
      role: "ADMIN" as const,
      xp: 500,
    },
    {
      nome: "Prof. Orientador",
      email: "editor@elorepx.edu.br",
      senha: "Editor@123",
      role: "EDITOR" as const,
      xp: 250,
    },
    {
      nome: "Estudante Olímpico",
      email: "aluno@elorepx.edu.br",
      senha: "Aluno@123",
      role: "USER" as const,
      xp: 120,
    },
  ];

  const usuarios = new Map<string, User>();

  for (const conta of contasIniciais) {
    let user = await userRepo.findOne({ where: { email: conta.email } });
    if (!user) {
      user = userRepo.create({
        nome: conta.nome,
        email: conta.email,
        senhaHash: await bcrypt.hash(conta.senha, 10),
        role: conta.role,
        xp: conta.xp,
      });
      user = await userRepo.save(user);
    }
    usuarios.set(conta.email, user);
  }

  if ((await simuladoRepo.count()) === 0) {
    const editor = usuarios.get("editor@elorepx.edu.br")!;
    const aluno = usuarios.get("aluno@elorepx.edu.br")!;

    const s1 = await simuladoRepo.save(
      simuladoRepo.create({
        titulo: "Astronomia e Sistema Solar",
        olimpiada: "OBA",
        tema: "Astronomia",
        dificuldade: "FACIL",
        publicado: true,
        criador: editor,
      })
    );

    const s2 = await simuladoRepo.save(
      simuladoRepo.create({
        titulo: "Mecânica Clássica e Leis de Newton",
        olimpiada: "OBFEP",
        tema: "Mecânica",
        dificuldade: "MEDIO",
        publicado: true,
        criador: aluno,
      })
    );

    const s3 = await simuladoRepo.save(
      simuladoRepo.create({
        titulo: "Ligações Químicas e Tabela Periódica",
        olimpiada: "ONQ",
        tema: "Química Geral",
        dificuldade: "DIFICIL",
        publicado: true,
        criador: editor,
      })
    );

    await questaoRepo.save([
      questaoRepo.create({
        enunciado: "Qual planeta do Sistema Solar possui a maior massa?",
        alternativas: ["Terra", "Marte", "Júpiter", "Saturno"],
        respostaCorreta: "Júpiter",
        dificuldade: "FACIL",
        simulado: s1,
        autor: editor,
      }),
      questaoRepo.create({
        enunciado: "Qual é a unidade de força no Sistema Internacional (SI)?",
        alternativas: ["Joule", "Newton", "Watt", "Pascal"],
        respostaCorreta: "Newton",
        dificuldade: "MEDIO",
        simulado: s2,
        autor: aluno,
      }),
      questaoRepo.create({
        enunciado: "Qual tipo de ligação ocorre entre um metal e um ametal com transferência de elétrons?",
        alternativas: ["Covalente", "Iônica", "Metálica", "Ponte de Hidrogênio"],
        respostaCorreta: "Iônica",
        dificuldade: "DIFICIL",
        simulado: s3,
        autor: editor,
      }),
    ]);
  }
}