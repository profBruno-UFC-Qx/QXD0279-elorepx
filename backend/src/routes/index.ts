import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { olimpiadaController } from "../controllers/olimpiada.controller.js";
import { authenticate } from "../middlewares/auth.js";

export const apiRouter = Router()
apiRouter.get('/olimpiadas', olimpiadaController.listar)
apiRouter.post('/auth/register', authController.register)
apiRouter.post('/auth/login', authController.login)
apiRouter.post('/auth/logout', authenticate, authController.logout)
apiRouter.get('/auth/me', authenticate, authController.me)