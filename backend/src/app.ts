import path from "path";
import express from "express";
import cors from "cors";
import { errorMiddleware } from "./middlewares/error.middleware";
import authRoutes from "./modules/auth/auth.routes";
import conductorRoutes from "./modules/conductor/conductor.routes";
import vehiculoRoutes from "./modules/vehiculo/vehiculo.routes";
import lugarRoutes from "./modules/lugar/lugar.routes";
import servicioRoutes from "./modules/servicio/servicio.routes";
import servicioPublicoRoutes from "./modules/servicio/servicio.public.routes";
import solicitudRoutes from "./modules/solicitud/solicitud.routes";
import solicitudPublicoRoutes from "./modules/solicitud/solicitud.public.routes";
import viajeRoutes from "./modules/viaje/viaje.routes";
import reporteRoutes from "./modules/reporte/reporte.routes";
import paisPublicoRoutes from "./modules/pais/pais.public.routes";
import notificacionRoutes from "./modules/notificacion/notificacion.routes";

export const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.get("/api/health", (_req, res) => {
  res.status(200).json({ data: { status: "ok" } });
});

app.use("/api/auth", authRoutes);
app.use("/api/conductores", conductorRoutes);
app.use("/api/vehiculos", vehiculoRoutes);
app.use("/api/lugares", lugarRoutes);
app.use("/api/servicios", servicioRoutes);
app.use("/api/publico/servicios", servicioPublicoRoutes);
app.use("/api/solicitudes", solicitudRoutes);
app.use("/api/publico/solicitudes", solicitudPublicoRoutes);
app.use("/api/viajes", viajeRoutes);
app.use("/api/reportes", reporteRoutes);
app.use("/api/publico/paises", paisPublicoRoutes);
app.use("/api/notificaciones", notificacionRoutes);
app.use(errorMiddleware);
