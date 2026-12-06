import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { olimpiadaController } from "../controllers/olimpiada.controller.js";
import { questaoController } from "../controllers/questao.controller.js";
import { authenticate, requireRole } from "../middlewares/auth.js";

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