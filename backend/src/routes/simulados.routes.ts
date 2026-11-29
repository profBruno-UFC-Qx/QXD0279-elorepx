// backend/src/routes/simulados.routes.ts
import { Router } from "express";
import { SimuladoController } from "../controllers/simuladoController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
const controller = new SimuladoController();

router.get("/", (req, res) => controller.list(req, res));
router.get("/:id", (req, res) => controller.findById(req, res));
router.get("/:simuladoId/questoes", (req, res) => controller.listQuestoes(req, res));

router.post("/", requireAuth, (req, res) => controller.create(req, res));
router.put("/:id", requireAuth, (req, res) => controller.update(req, res));
router.delete("/:id", requireAuth, (req, res) => controller.remove(req, res));

router.post("/:simuladoId/questoes", requireAuth, (req, res) =>
  controller.createQuestao(req, res)
);
router.put("/questoes/:id", requireAuth, (req, res) =>
  controller.updateQuestao(req, res)
);
router.delete("/questoes/:id", requireAuth, (req, res) =>
  controller.removeQuestao(req, res)
);

export default router;