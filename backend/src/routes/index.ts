import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { cientistaController } from "../controllers/cientista.controller.js";
import { conteudoDinamicoController } from "../controllers/conteudo.controller.js";
import { desempenhoController } from "../controllers/desempenho.controller.js";
import { feedbackController } from "../controllers/feedback.controller.js";
import { gamificacaoController } from "../controllers/gamificacao.controller.js";
import { olimpiadaController } from "../controllers/olimpiada.controller.js";
import { questaoController } from "../controllers/questao.controller.js";
import { quizController } from "../controllers/quiz.controller.js";
import { relatoController } from "../controllers/relato.controller.js";
import { usuarioController } from "../controllers/usuario.controller.js";
import { aiRateLimit } from "../middlewares/aiRateLimit.js";
import { authenticate, optionalAuth, requireRole } from "../middlewares/auth.js";

const admin = requireRole('admin')
const professorOuAdmin = requireRole('professor', 'admin')

export const apiRouter = Router()

apiRouter.get('/olimpiadas', olimpiadaController.listar)
apiRouter.get('/olimpiadas/:id', olimpiadaController.buscar)
apiRouter.post('/olimpiadas', authenticate, admin, olimpiadaController.criar)
apiRouter.put('/olimpiadas/:id', authenticate, admin, olimpiadaController.atualizar)
apiRouter.delete('/olimpiadas/:id', authenticate, admin, olimpiadaController.remover)

apiRouter.get('/questoes', authenticate, professorOuAdmin, questaoController.listar)
apiRouter.get('/questoes/:id', authenticate, professorOuAdmin, questaoController.buscar)
apiRouter.post('/questoes', authenticate, professorOuAdmin, questaoController.criar)
apiRouter.put('/questoes/:id', authenticate, professorOuAdmin, questaoController.atualizar)
apiRouter.delete('/questoes/:id', authenticate, professorOuAdmin, questaoController.remover)

apiRouter.post('/auth/register', authController.register)
apiRouter.post('/auth/login', authController.login)
apiRouter.post('/auth/logout', authenticate, authController.logout)
apiRouter.get('/auth/me', authenticate, authController.me)

apiRouter.get('/quiz/questoes', authenticate, quizController.questoes)
apiRouter.post('/quiz/corrigir', authenticate, quizController.corrigir)
apiRouter.get('/quiz/niveis', quizController.niveis)

apiRouter.get('/perfil', authenticate, gamificacaoController.perfil)
apiRouter.get('/gamificacao/missoes', optionalAuth, gamificacaoController.missoes)

apiRouter.post('/ia/curiosidade', authenticate, aiRateLimit, conteudoDinamicoController.curiosidadeDeQuestao)
apiRouter.get('/curiosidade-do-dia', conteudoDinamicoController.curiosidadeDoDia)
apiRouter.get('/conteudo/nasa/apod', conteudoDinamicoController.nasaApod)

apiRouter.get('/cientistas', cientistaController.listar)
apiRouter.get('/cientistas/:id', cientistaController.buscar)
apiRouter.post('/cientistas', authenticate, admin, cientistaController.criar)
apiRouter.put('/cientistas/:id', authenticate, admin, cientistaController.atualizar)
apiRouter.delete('/cientistas/:id', authenticate, admin, cientistaController.remover)

apiRouter.get('/relatos', relatoController.listar)
apiRouter.get('/relatos/:id', relatoController.buscar)
apiRouter.post('/relatos', authenticate, admin, relatoController.criar)
apiRouter.put('/relatos/:id', authenticate, admin, relatoController.atualizar)
apiRouter.delete('/relatos/:id', authenticate, admin, relatoController.remover)

apiRouter.get('/desempenho/resumo', authenticate, professorOuAdmin, desempenhoController.resumo)
apiRouter.get('/desempenho/alunos', authenticate, professorOuAdmin, desempenhoController.alunos)

apiRouter.get('/usuarios', authenticate, admin, usuarioController.listar)
apiRouter.patch('/usuarios/:id/role', authenticate, admin, usuarioController.updateRole)
apiRouter.delete('/usuarios/:id', authenticate, admin, usuarioController.remover)

apiRouter.get('/feedback', authenticate, feedbackController.listar)
apiRouter.post('/feedback', authenticate, feedbackController.criar)
apiRouter.put('/feedback/:id', authenticate, feedbackController.atualizar)
apiRouter.delete('/feedback/:id', authenticate, feedbackController.remover)
