import { Router } from "express";
import * as lugarController from "./lugar.controller";
import { createLugarSchema, updateLugarSchema } from "./lugar.schema";
import { validate } from "../../middlewares/validate.middleware";
import { requireAuth } from "../../middlewares/auth.middleware";

const router = Router();

router.use(requireAuth);

router.get("/", lugarController.list);
router.get("/resumen", lugarController.resumen);
router.get("/:id", lugarController.getById);
router.post("/", validate(createLugarSchema), lugarController.create);
router.patch("/:id", validate(updateLugarSchema), lugarController.update);
router.patch("/:id/activar", lugarController.activate);
router.delete("/:id", lugarController.remove);

export default router;
