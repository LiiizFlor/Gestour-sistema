import { Router } from "express";
import * as servicioController from "./servicio.controller";
import * as imagenesController from "./servicio.imagenes.controller";
import { createServicioSchema, updateServicioSchema } from "./servicio.schema";
import { reordenarImagenesSchema } from "./servicio.imagenes.schema";
import { validate } from "../../middlewares/validate.middleware";
import { requireAuth } from "../../middlewares/auth.middleware";
import { uploadImagenesServicio } from "../../middlewares/upload.middleware";

const router = Router();

router.use(requireAuth);

router.get("/", servicioController.list);
router.get("/resumen", servicioController.resumen);
router.get("/:id", servicioController.getById);
router.post("/", validate(createServicioSchema), servicioController.create);
router.patch("/:id", validate(updateServicioSchema), servicioController.update);
router.patch("/:id/activar", servicioController.activate);
router.delete("/:id", servicioController.remove);

router.post("/:id/imagenes", uploadImagenesServicio, imagenesController.subir);
router.patch(
  "/:id/imagenes/orden",
  validate(reordenarImagenesSchema),
  imagenesController.reordenar,
);
router.patch("/:id/imagenes/:imagenId/portada", imagenesController.marcarPortada);
router.delete("/:id/imagenes/:imagenId", imagenesController.eliminar);

export default router;
