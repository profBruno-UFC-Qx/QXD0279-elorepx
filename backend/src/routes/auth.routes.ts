import { Router } from "express";
import { AuthController } from "../controllers/authController.js";
import { requireAuth, requireRoles } from "../middleware/authMiddleware.js";

const router = Router();
const controller = new AuthController();

router.post("/register", (req, res) => controller.register(req, res));
router.post("/login", (req, res) => controller.login(req, res));
router.post("/logout", requireAuth, (req, res) => controller.logout(req, res));
router.get("/me", requireAuth, (req, res) => controller.me(req, res));
router.get("/users", requireAuth, requireRoles("ADMIN"), (req, res) =>
  controller.listUsers(req, res)
);
router.patch("/users/:id/role", requireAuth, requireRoles("ADMIN"), (req, res) =>
  controller.updateRole(req, res)
);
router.put("/users/:id", requireAuth, (req, res) =>
  controller.updateUser(req, res)
);
router.delete("/users/:id", requireAuth, (req, res) =>
  controller.deleteUser(req, res)
);

export default router;