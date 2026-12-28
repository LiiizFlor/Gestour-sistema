# GesTour

Sistema web para gestionar excursiones y traslados turísticos: el catálogo de servicios, las reservas, las cotizaciones y pagos, la flota de vehículos, los guías y los reportes.

El turista puede ver la oferta y pedir su reserva sin registrarse. El personal de la agencia cuenta con un panel con login para cotizar, controlar cupos y vehículos, y seguir el estado de cada reserva.

Es un proyecto académico de la materia Ingeniería de Software II (Ingeniería Informática), desarrollado por el Grupo 10 con Scrum.

## Qué hace

**Para el turista (sin cuenta)**
- Ver el catálogo de excursiones, con descripción, imágenes, mapa del recorrido y modalidades.
- Ver el catálogo de traslados, con puntos de partida, destino y tiempo estimado.
- Pedir una reserva eligiendo servicio, modalidad, fecha y cantidad de pasajeros. Recibe un código único.
- Consultar su cupón de pago con el código de reserva: resumen del servicio, monto a pagar y alias bancario de la agencia.
- Recibir notificaciones cuando se registra su reserva y cuando el cupón está disponible.

**Para el personal (con login)**
- Iniciar sesión con usuario y contraseña. Hay dos roles: `PROPIETARIO` y `ADMINISTRATIVO`.
- Administrar el catálogo de excursiones y traslados.
- Registrar guías turísticos y ver su disponibilidad.
- Controlar la disponibilidad de vehículos por fecha y servicio, para no vender lugares de más.
- Registrar reservas que llegan por teléfono, de forma presencial o por mensaje.
- Cotizar una reserva (monto total y seña) y seguir su estado: pendiente, cotizada, señada, confirmada o cancelada.
- Cancelar reservas indicando motivo, fecha y temporada. Las reservas pendientes que vencen sin pago se cancelan solas y liberan el cupo.
- Recibir avisos de nuevas reservas con la disponibilidad de transporte.
- Consultar reportes por destino, temporada, pasajeros y uso de vehículos.

## Qué no incluye

- Cobros online automáticos: el pago es por transferencia y el personal lo registra a mano.
- Sincronización con Booking o Airbnb.
- Chatbots.
- Facturación electrónica.

## Tecnologías

| Capa | Herramientas |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS, Recharts (reportes), Leaflet (mapas) |
| Backend | Node.js, Express, TypeScript |
| Base de datos | PostgreSQL con Prisma ORM |
| Validación | Zod |
| Autenticación | JSON Web Tokens, contraseñas con bcrypt |
| Subida de archivos | Multer (imágenes de excursiones, máx. 5 MB) |
| Código compartido | Paquete `shared` usado por frontend y backend |
| Control de versiones | Git y GitHub, una rama por desarrollador |
| Prototipo | Figma Make |

## Estructura del proyecto

```
gestour-sistema/
├── backend/     # API en Express + TypeScript
├── frontend/    # aplicación React
├── shared/      # código compartido entre frontend y backend
├── docs/        # documentación del proyecto
├── CLAUDE.md
└── README.md
```

En el backend cada módulo separa la validación de entradas (`*.schema.ts`), la lógica de negocio (`*.service.ts`) y un manejador global de errores (`error.middleware.ts`).

## Instalación

Requisitos: Node.js, npm y una base de datos PostgreSQL.

```bash
# 1. Clonar el repositorio
git clone [URL del repositorio]
cd gestour-sistema

# 2. Backend
cd backend
npm install
cp .env.example .env        # en Windows: copy .env.example .env
# completar las variables del .env (ver abajo)
npm run prisma:migrate
npm run seed                # carga usuarios y datos de demostración
npm run dev                 # API en http://localhost:3000

# 3. Frontend (en otra terminal)
cd frontend
npm install
npm run dev                 # Vite muestra la URL, normalmente http://localhost:5173
```

### Variables de entorno

Se configuran en `backend/.env`.

| Variable | Para qué sirve |
|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL, por ejemplo `postgresql://usuario:password@localhost:5432/sistema_turismo?schema=public` |
| `JWT_SECRET` | Clave larga y aleatoria para firmar los tokens |
| `JWT_EXPIRES_IN` | Duración de la sesión, por ejemplo `8h` |
| `PORT` | Puerto del backend (3000 por defecto) |

El archivo `.env` no se sube al repositorio.

### Scripts disponibles

| Carpeta | Comando | Función |
|---|---|---|
| backend | `npm run dev` | Servidor en modo desarrollo con recarga |
| backend | `npm run build` | Compila TypeScript a `dist/` |
| backend | `npm start` | Ejecuta la versión compilada |
| backend | `npm run seed` | Carga usuarios y datos de demostración (ver más abajo) |
| backend | `npm run prisma:migrate` | Aplica migraciones |
| backend | `npm run prisma:studio` | Explorador visual de la base |
| frontend | `npm run dev` | Servidor de desarrollo |
| frontend | `npm run build` | Compila para producción |
| frontend | `npm run preview` | Sirve la compilación localmente |
| frontend | `npm run lint` | Verifica tipos |

### Datos iniciales (seed)

`npm run seed` deja el sistema listo para probarlo. Carga:

- Dos usuarios para el panel administrativo.
- Países y provincias argentinas.
- 20 conductores y 20 vehículos de ejemplo, con licencias y services en distintos estados de vencimiento.
- Lugares de la región, 9 excursiones y 2 traslados con paradas y preguntas frecuentes.
- 40 solicitudes de reserva de ejemplo, en todos los estados y con su historial.

**Usuarios de prueba**

| Rol | Email | Contraseña |
|---|---|---|
| `PROPIETARIO` | propietario@gestour.com.ar | `Propietario123!` |
| `ADMINISTRATIVO` | administrativo@gestour.com.ar | `Administrativo123!` |

Son credenciales de desarrollo. Hay que cambiarlas o eliminarlas antes de publicar el sistema.

### Acceso al panel administrativo

El panel no tiene enlace desde la vista pública. Con el frontend levantado, entrar a http://localhost:5173/login e iniciar sesión con alguno de los usuarios de prueba. Al ingresar se llega a `/panel`.

| Ruta | Contenido |
|---|---|
| `/` | Inicio público |
| `/excursiones` y `/traslados` | Catálogos públicos, con detalle y solicitud de reserva |
| `/login` | Inicio de sesión del personal |
| `/panel` | Inicio del panel |
| `/panel/servicios` | Catálogo de excursiones y traslados |
| `/panel/lugares` | Lugares y paradas |
| `/panel/conductores` y `/panel/vehiculos` | Flota y personal |
| `/panel/solicitudes` | Solicitudes de reserva, cotización, seña y pago total |
| `/panel/viajes` | Viajes |
| `/panel/notificaciones` | Notificaciones |
| `/panel/reportes` | Reportes (solo `PROPIETARIO`) |

> **Atención:** cada vez que se ejecuta el seed se borran todas las solicitudes existentes y se vuelven a generar las de demostración. No correrlo sobre una base con reservas reales.

## Equipo

Grupo 10: Martínez, Mamaní, Ortega y Olea.