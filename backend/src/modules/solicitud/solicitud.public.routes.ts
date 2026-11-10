import { Router } from "express";
import * as solicitudController from "./solicitud.controller";
import { crearSolicitudPublicaSchema } from "./solicitud.schema";
import { validate } from "../../middlewares/validate.middleware";
import { getArgentinaId } from "../pais/pais.service";

const router = Router();

router.post(
  "/",
  validate(async () => crearSolicitudPublicaSchema(await getArgentinaId())),
  solicitudController.crearPublico,
);

export default router;
