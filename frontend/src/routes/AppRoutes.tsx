import { Route, Routes } from "react-router-dom";
import { LoginPage } from "../pages/publico/LoginPage";
// Importamos las 3 páginas nuevas en lugar de CatalogoPage
import { HomePage } from "../pages/publico/HomePage";
import { ExcursionesPage } from "../pages/publico/ExcursionesPage";
import { TrasladosPage } from "../pages/publico/TrasladosPage";
import { ServicioDetallePage } from "../pages/publico/ServicioDetallePage";
import { SolicitarReservaPage } from "../pages/publico/SolicitarReservaPage";
import { PanelPage } from "../pages/admin/PanelPage";
import { ConductoresPage } from "../pages/admin/conductor/ConductoresPage";
import { VehiculosPage } from "../pages/admin/vehiculo/VehiculosPage";
import { LugaresPage } from "../pages/admin/lugar/LugaresPage";
import { ServiciosPage } from "../pages/admin/servicio/ServiciosPage";
import { ServicioFormPage } from "../pages/admin/servicio/ServicioFormPage";
import { SolicitudesPage } from "../pages/admin/solicitud/SolicitudesPage";
import { SolicitudDetallePage } from "../pages/admin/solicitud/SolicitudDetallePage";
import { SolicitudNuevaPage } from "../pages/admin/solicitud/SolicitudNuevaPage";
import { SolicitudEditarPage } from "../pages/admin/solicitud/SolicitudEditarPage";
import { SolicitudSenarPage } from "../pages/admin/solicitud/SolicitudSenarPage";
import { ViajesPage } from "../pages/admin/viaje/ViajesPage";
import { ViajeDetallePage } from "../pages/admin/viaje/ViajeDetallePage";
import { ReportesPage } from "../pages/admin/reporte/ReportesPage";
import { PanelLayout } from "../layouts/PanelLayout";
import { PublicoLayout } from "../layouts/PublicoLayout";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { NotificacionesPage } from "../pages/admin/notificacion/NotificacionesPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicoLayout />}>
        {/* Rutas públicas actualizadas */}
        <Route path="/" element={<HomePage />} />
        <Route path="/excursiones" element={<ExcursionesPage />} />
        <Route path="/traslados" element={<TrasladosPage />} />
        
        <Route path="/excursiones/:id" element={<ServicioDetallePage />} />
        <Route path="/excursiones/:id/reservar" element={<SolicitarReservaPage />} />
        <Route path="/traslados/:id" element={<ServicioDetallePage />} />
        <Route path="/traslados/:id/reservar" element={<SolicitarReservaPage />} />
      </Route>
      
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<PanelLayout />}>
          <Route path="/panel" element={<PanelPage />} />
          <Route path="/panel/conductores" element={<ConductoresPage />} />
          <Route path="/panel/vehiculos" element={<VehiculosPage />} />
          <Route path="/panel/lugares" element={<LugaresPage />} />
          <Route path="/panel/servicios" element={<ServiciosPage />} />
          <Route path="/panel/servicios/nuevo" element={<ServicioFormPage />} />
          <Route path="/panel/servicios/:id/editar" element={<ServicioFormPage />} />
          <Route path="/panel/solicitudes" element={<SolicitudesPage />} />
          <Route path="/panel/solicitudes/nueva" element={<SolicitudNuevaPage />} />
          <Route path="/panel/solicitudes/:id/editar" element={<SolicitudEditarPage />} />
          <Route path="/panel/solicitudes/:id/senar" element={<SolicitudSenarPage />} />
          <Route
            path="/panel/solicitudes/:id/pago-total"
            element={<SolicitudSenarPage modo="pago-total" />}
          />
          <Route path="/panel/solicitudes/:id" element={<SolicitudDetallePage />} />
          <Route path="/panel/viajes" element={<ViajesPage />} />
          <Route path="/panel/viajes/:id" element={<ViajeDetallePage />} />
          <Route path="/panel/notificaciones" element={<NotificacionesPage />} />

          <Route element={<ProtectedRoute roles={["PROPIETARIO"]} />}>
            <Route path="/panel/reportes" element={<ReportesPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}