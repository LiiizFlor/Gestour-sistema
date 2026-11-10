import { Router } from "express";
import * as solicitudController from "./solicitud.controller";
import {
  actualizarSolicitudSchema,
  cancelarSolicitudSchema,
  confirmarSolicitudSchema,
  cotizarSolicitudSchema,
  crearSolicitudManualSchema,
  pagoTotalSolicitudSchema,
  senarSolicitudSchema,
} from "./solicitud.schema";
import { validate } from "../../middlewares/validate.middleware";
import { requireAuth } from "../../middlewares/auth.middleware";
import { getArgentinaId } from "../pais/pais.service";

const router = Router();

router.use(requireAuth);

router.get("/", solicitudController.list);
router.get("/resumen", solicitudController.resumen);
router.get("/:id", solicitudController.getById);
router.post(
  "/",
  validate(async () => crearSolicitudManualSchema(await getArgentinaId())),
  solicitudController.create,
);
router.patch("/:id", validate(actualizarSolicitudSchema), solicitudController.update);
router.patch("/:id/cotizar", validate(cotizarSolicitudSchema), solicitudController.cotizar);
router.patch("/:id/cancelar", validate(cancelarSolicitudSchema), solicitudController.cancelar);
router.patch("/:id/senar", validate(senarSolicitudSchema), solicitudController.senar);
router.patch(
  "/:id/pago-total",
  validate(pagoTotalSolicitudSchema),
  solicitudController.pagoTotal,
);
router.patch("/:id/pasajeros/:pasajeroId/baja", solicitudController.bajaPasajero);
router.patch(
  "/:id/confirmar",
  validate(confirmarSolicitudSchema),
  solicitudController.confirmar,
);

export default router;
