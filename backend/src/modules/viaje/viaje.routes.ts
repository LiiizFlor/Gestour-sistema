import { Router } from "express";
import * as viajeController from "./viaje.controller";
import { actualizarAsignacionSchema, actualizarEstadoViajeSchema } from "./viaje.schema";
import { validate } from "../../middlewares/validate.middleware";
import { requireAuth } from "../../middlewares/auth.middleware";

const router = Router();

router.use(requireAuth);

router.get("/compartidos-disponibles", viajeController.compartidosDisponibles);
router.get("/vehiculos-disponibles", viajeController.vehiculosDisponibles);
router.get("/conductores-disponibles", viajeController.conductoresDisponibles);
router.get("/", viajeController.list);
router.get("/:id", viajeController.getById);
router.patch(
  "/:id/asignacion",
  validate(actualizarAsignacionSchema),
  viajeController.actualizarAsignacion,
);
router.patch(
  "/:id/estado",
  validate(actualizarEstadoViajeSchema),
  viajeController.actualizarEstado,
);

export default router;
