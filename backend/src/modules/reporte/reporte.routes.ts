import { Router } from "express";
import * as reporteController from "./reporte.controller";
import { requireAuth } from "../../middlewares/auth.middleware";
import { requireRol } from "../../middlewares/roles.middleware";

const router = Router();

router.use(requireAuth);
router.use(requireRol("PROPIETARIO"));

router.get("/embudo-conversion", reporteController.embudoConversion);
router.get("/ingresos", reporteController.ingresos);
router.get("/estacionalidad", reporteController.estacionalidad);
router.get("/producto", reporteController.producto);
router.get("/operacion", reporteController.operacion);
router.get("/perfil-turista", reporteController.perfilTurista);

export default router;
