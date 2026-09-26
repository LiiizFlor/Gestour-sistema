import { Router } from "express";
import * as solicitudController from "./solicitud.controller";
import { crearSolicitudPublicaSchema } from "./solicitud.schema";
import { validate } from "../../middlewares/validate.middleware";

const router = Router();

router.post("/", validate(crearSolicitudPublicaSchema), solicitudController.crearPublico);

export default router;
