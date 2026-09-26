import { Router } from "express";
import * as conductorController from "./conductor.controller";
import { createConductorSchema, updateConductorSchema } from "./conductor.schema";
import { validate } from "../../middlewares/validate.middleware";
import { requireAuth } from "../../middlewares/auth.middleware";

const router = Router();

router.use(requireAuth);

router.get("/", conductorController.list);
router.get("/resumen", conductorController.resumen);
router.get("/:id", conductorController.getById);
router.post("/", validate(createConductorSchema), conductorController.create);
router.patch("/:id", validate(updateConductorSchema), conductorController.update);
router.patch("/:id/activar", conductorController.activate);
router.delete("/:id", conductorController.remove);

export default router;
