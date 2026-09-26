import { Router } from "express";
import * as servicioController from "./servicio.controller";

const router = Router();

router.get("/", servicioController.listPublico);
router.get("/:id", servicioController.getByIdPublico);

export default router;
