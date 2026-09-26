import { Router } from "express";
import * as vehiculoController from "./vehiculo.controller";
import { createVehiculoSchema, updateVehiculoSchema } from "./vehiculo.schema";
import { validate } from "../../middlewares/validate.middleware";
import { requireAuth } from "../../middlewares/auth.middleware";

const router = Router();

router.use(requireAuth);

router.get("/", vehiculoController.list);
router.get("/resumen", vehiculoController.resumen);
router.get("/:id", vehiculoController.getById);
router.post("/", validate(createVehiculoSchema), vehiculoController.create);
router.patch("/:id", validate(updateVehiculoSchema), vehiculoController.update);
router.patch("/:id/activar", vehiculoController.activate);
router.delete("/:id", vehiculoController.remove);

export default router;
