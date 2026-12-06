import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { olimpiadaController } from "../controllers/olimpiada.controller.js";

export const apiRouter = Router()
apiRouter.get('/olimpiadas', olimpiadaController.listar)
apiRouter.post('/auth/register', authController.register)
apiRouter.post('/auth/login', authController.login)