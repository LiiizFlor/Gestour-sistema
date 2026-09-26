import { Router } from "express";
import * as paisController from "./pais.controller";

const router = Router();

router.get("/", paisController.list);
router.get("/:id/provincias", paisController.listProvincias);

export default router;
