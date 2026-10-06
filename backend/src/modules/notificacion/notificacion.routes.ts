import { Router } from "express";
import * as notificacionController from "./notificacion.controller";
import { requireAuth } from "../../middlewares/auth.middleware";

const router = Router();

router.use(requireAuth);

router.get("/", notificacionController.list);
router.get("/count", notificacionController.countNoLeidas);
router.patch("/leer-todas", notificacionController.marcarTodasLeidas);
router.patch("/:id/leer", notificacionController.marcarLeida);

export default router;