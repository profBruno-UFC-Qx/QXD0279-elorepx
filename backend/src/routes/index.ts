import { Router } from "express";
import { olimpiadaController } from "../controller/olimpiada.controller.js";

export const apiRouter = Router()
apiRouter.get('/olimpiadas', olimpiadaController.listar)