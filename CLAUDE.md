la agencia se llama Gestour y su dominio es gestour.com.ar

# Sistema de gestión de excursiones y traslados

Aplicación web para una agencia de turismo de Jujuy (gestour). Tiene dos ámbitos: un catálogo público donde el turista consulta excursiones y envía solicitudes de reserva sin registrarse, y un panel administrativo protegido por login donde se gestionan las solicitudes, la flota, los conductores y los viajes. El propietario accede además a una sección de reportes.

Corre en local. Sin deploy.

## Documentación de referencia

- `docs/descripcion-funcional.md` — cómo funciona el sistema, actores, flujos y reglas. **Leer antes de implementar cualquier módulo nuevo.**
- `docs/modelo-de-datos.md` — tablas, campos, relaciones y validaciones que van en la capa de servicio.

## Stack

Backend: Node, TypeScript, Express, Prisma, PostgreSQL.
Frontend: React, TypeScript, Vite, Tailwind CSS.
Mapas: Leaflet sobre OpenStreetMap.
Validación de entrada: Zod.

Las versiones exactas están en los `package.json`. Consultarlos antes de escribir código que dependa de la API de una librería.

## Estructura

```
backend/
├── prisma/            schema.prisma, migrations/, seed.ts
├── uploads/           imágenes locales (fuera de git)
└── src/
    ├── config/        variables de entorno y umbrales
    ├── lib/           cliente de prisma y utilidades
    ├── middlewares/   auth, roles, errores, subida de archivos
    ├── modules/       una carpeta por módulo del dominio
    │   └── <modulo>/
    │       ├── <modulo>.routes.ts
    │       ├── <modulo>.controller.ts
    │       ├── <modulo>.service.ts
    │       └── <modulo>.schema.ts
    ├── app.ts
    └── server.ts

frontend/
└── src/
    ├── api/           cliente http y llamadas por módulo
    ├── components/    componentes reutilizables
    ├── layouts/       layout público y layout del panel
    ├── hooks/
    ├── context/       sesión y usuario autenticado
    ├── types/
    ├── utils/         formato de fechas y montos
    ├── pages/
    │   ├── publico/
    │   └── admin/<modulo>/
    ├── routes/
    ├── App.tsx
    └── main.tsx
```

**Todo módulo nuevo replica exactamente esta estructura.** Las carpetas de `pages/admin/` se llaman igual que los módulos del backend.

## Responsabilidades por capa

`routes` declara endpoints y encadena middlewares. Nada más.

`controller` lee la request, llama al servicio y arma la respuesta. Sin lógica de negocio, sin consultas a Prisma.

`service` contiene **toda** la lógica de negocio y es el único que habla con Prisma. Las reglas que el esquema no puede expresar viven acá.

`schema` define las validaciones de entrada con Zod.

No hay capa de repositorios: el cliente de Prisma ya cumple esa función.

## Convenciones

El dominio se escribe en español y en singular: `vehiculo`, `conductor`, `solicitud`, `viaje`. Eso aplica a modelos de Prisma, carpetas de módulos, rutas de la API y nombres de campos.

Las funciones y variables se escriben en inglés salvo cuando nombran un concepto del dominio. Preferir `createSolicitud` sobre `crearSolicitud` o `createRequest`.

Componentes de React en PascalCase. Un componente por archivo.

Las rutas de la API siguen `/api/<modulo>` en plural: `/api/solicitudes`, `/api/vehiculos`.

Nombres de tablas en la base en snake_case singular, mapeados con `@@map`.

Fechas: las que representan un día calendario (fecha del servicio, fecha de pago, último service) se guardan como `@db.Date`, sin hora ni zona horaria. Las marcas de tiempo del sistema son `DateTime` completo.

Montos: `Decimal(12,2)`. Nunca `Float`.

## Formato de respuesta de la API

Éxito:

```json
{ "data": {} }
```

Error:

```json
{ "error": { "message": "texto", "code": "CODIGO_OPCIONAL" } }
```

Los errores se manejan con un middleware central. Los servicios lanzan excepciones tipadas; los controladores no arman respuestas de error a mano.

Códigos: 200 lectura, 201 creación, 400 validación, 401 sin sesión, 403 sin permiso, 404 inexistente, 409 conflicto de regla de negocio.

## Roles

`PROPIETARIO` tiene acceso total. `ADMINISTRATIVO` accede a todo lo operativo pero **no** a los reportes. El turista no tiene cuenta: el catálogo público y el envío de solicitudes son endpoints sin autenticación.

## Reglas de negocio

Estas reglas no se deducen del esquema y deben respetarse en la capa de servicio:

El **viaje nace cuando la solicitud se seña**, no antes. Cotizar no crea viaje ni reserva vehículos.

Un viaje **privado** admite exactamente una solicitud, aunque le sobren asientos. Un viaje **compartido** admite varias mientras la suma de sus pasajeros no supere la capacidad asignada.

Un vehículo o un conductor **no pueden estar asignados a dos viajes de la misma fecha**. Verificar antes de confirmar cualquier asignación.

La **seña no se reintegra**. Una solicitud cancelada que llegó a estar señada computa como ingreso del mes en que se cobró la seña.

**Ninguna solicitud cambia de estado por vencimiento automático.** No hay jobs ni cron que muten registros. Los listados de seguimiento son consultas; la transición siempre la ejecuta un usuario.

**Toda transición de estado escribe una fila en el historial**, dentro de la misma transacción que actualiza la solicitud.

El campo `origen` de la solicitud lo fija el backend: `WEB` cuando entra por el formulario público, y solo se ofrece selector cuando la carga es manual desde el panel.

`Lugar` es exclusivamente geografía operativa de Jujuy (orígenes, destinos, paradas). La procedencia de los turistas usa `Pais` y `Provincia`, que son tablas distintas.

Los umbrales de los listados de seguimiento viven en la tabla `Configuracion`, nunca escritos dentro de una consulta.

## Comandos

```bash
# backend
npm run dev
npx prisma migrate dev --name <nombre>
npx prisma generate
npx prisma studio
npm run seed

# frontend
npm run dev
```

## Qué no hacer

No ejecutar `prisma migrate reset` ni ninguna migración destructiva sin pedirlo explícitamente.

No modificar `schema.prisma` como efecto secundario de otra tarea. Los cambios de esquema se piden y se revisan aparte.

No instalar dependencias nuevas sin consultar.

No crear archivos de documentación, resúmenes ni READMEs que no se hayan pedido.

No usar `any` en TypeScript.

No dejar credenciales ni URLs de base de datos en el código: van en `.env`.

## Estado del desarrollo

El sistema se construye módulo por módulo, backend y frontend en simultáneo para cada uno. Orden previsto:

1. `usuario` y `auth` — incluye el armado inicial del proyecto
2. `pais` y `provincia`
3. `vehiculo`
4. `conductor`
5. `lugar`
6. `servicio` (con paradas e imágenes)
7. `solicitud` (con pasajeros e historial)
8. `viaje` (con asignaciones)
9. `reporte` — con datos simulados en el backend; falta conectar las consultas reales a Prisma

Actualizar esta lista a medida que cada módulo se completa.
