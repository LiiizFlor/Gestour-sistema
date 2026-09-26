# Modelo de datos — etapa actual

Sistema web de gestión de excursiones y traslados. Motor PostgreSQL, acceso mediante Prisma.

Este documento describe **únicamente las tablas implementadas hasta el momento**. El modelo completo del sistema está en `modelo-de-datos-completo.md` y sirve de referencia para las etapas siguientes, pero no debe implementarse por adelantado.

Tablas vigentes: `Usuario`, `Pais`, `Provincia`, `Vehiculo`, `Conductor`, `Lugar`, `Servicio`, `Parada`, `PreguntaFrecuente`, `ImagenServicio`, `Solicitud`, `Pasajero`, `HistorialEstadoSolicitud`, `Pago`, `Viaje`, `AsignacionVehiculo`.

---

## Usuario

Personal de la agencia con acceso al panel. El turista no se registra, de modo que esta tabla contiene únicamente propietario y administrativos.

| Campo                | Tipo      | Notas                         |
| -------------------- | --------- | ----------------------------- |
| id                   | uuid      | PK                            |
| nombre, apellido     | texto     |                               |
| email                | texto     | único, credencial de acceso   |
| passwordHash         | texto     | hash con bcrypt o argon2      |
| rol                  | enum      | PROPIETARIO, ADMINISTRATIVO   |
| activo               | booleano  | baja lógica, nunca se elimina |
| createdAt, updatedAt | timestamp |                               |

La baja es lógica y no física porque esta tabla es referenciada por el historial de cambios de estado y por los pagos. Borrar un usuario rompería la trazabilidad.

**Relación:** 1 a N con `Solicitud` (como quien la creó manualmente, `creadaPorId`, opcional), con `HistorialEstadoSolicitud` (como quien ejecutó la transición, opcional) y con `Pago` (como quien lo registró, obligatorio).

---

## Pais

Catálogo cerrado de países. Se carga completo en el seed y no se administra desde el panel.

| Campo  | Tipo  | Notas |
| ------ | ----- | ----- |
| id     | uuid  | PK    |
| nombre | texto | único |

**Relación:** un país tiene muchas provincias. También es referenciado dos veces desde `Pasajero`: como nacionalidad y como país de residencia, cada una con su propia relación inversa (`pasajerosPorNacionalidad`, `pasajerosPorResidencia`) porque son dos FK distintas a la misma tabla.

## Provincia

Subdivisión de un país. En la práctica se cargan las veinticuatro argentinas, pero la tabla queda preparada para incorporar las de países limítrofes si más adelante hiciera falta.

| Campo  | Tipo      | Notas |
| ------ | --------- | ----- |
| id     | uuid      | PK    |
| nombre | texto     |       |
| paisId | FK a Pais |       |

Unicidad sobre nombre más país, para que no se cargue Jujuy dos veces.

**Relación:** N a 1 con `Pais`, obligatoria. Muchas provincias pertenecen a un país; cada provincia pertenece a uno solo. La clave foránea vive del lado que se repite, es decir en `Provincia`. También 1 a N con `Pasajero`, opcional: solo se completa cuando el país de residencia del pasajero es Argentina.

Ambas tablas existen para registrar la procedencia de los turistas, que es un universo abierto y mundial. No deben confundirse con `Lugar`, que representa la geografía operativa de la agencia en Jujuy: orígenes, destinos y paradas del recorrido (ver más abajo).

---

## Vehiculo

| Campo                | Tipo            | Notas                                       |
| -------------------- | --------------- | ------------------------------------------- |
| id                   | uuid            | PK                                          |
| dominio              | texto           | único                                       |
| marca, modelo        | texto           |                                             |
| tipo                 | enum            | AUTO, CAMIONETA, MINIBUS, TRAFIC            |
| capacidadPasajeros   | entero          | base del futuro cálculo de ocupación        |
| fechaUltimoService   | fecha, opcional | único dato de mantenimiento que se registra |
| activo               | booleano        | baja lógica                                 |
| createdAt, updatedAt | timestamp       |                                             |

No se lleva historial de taller ni estados intermedios de mantenimiento.

**Relación:** 1 a N con `AsignacionVehiculo`.

## Conductor

| Campo                | Tipo            | Notas                                          |
| -------------------- | --------------- | ---------------------------------------------- |
| id                   | uuid            | PK                                             |
| nombre, apellido     | texto           |                                                |
| dni                  | texto           | único                                          |
| telefono             | texto           |                                                |
| email                | texto, opcional |                                                |
| tipoLicencia         | texto           |                                                |
| vencimientoLicencia  | fecha, opcional | habilita una futura alerta de licencia vencida |
| activo               | booleano        | baja lógica                                    |
| createdAt, updatedAt | timestamp       |                                                |

**Relación:** 1 a N con `AsignacionVehiculo`.

**Vehículo y conductor no se relacionan entre sí, ni ahora ni después.** Su vínculo se establece viaje por viaje, a través de `AsignacionVehiculo`. Un mismo conductor puede manejar unidades distintas según el día y una misma unidad puede rotar entre conductores.

## Lugar

Geografía operativa de la agencia: localidades y parajes de Jujuy que funcionan como origen, destino o parada de una excursión o traslado. No se usa para registrar la procedencia de los turistas — eso lo resuelven `Pais` y `Provincia`.

| Campo                  | Tipo            | Notas                                                                          |
| ---------------------- | --------------- | ------------------------------------------------------------------------------- |
| id                     | uuid            | PK                                                                              |
| nombre                 | texto           | único                                                                           |
| provincia              | texto, opcional | libre, no relación; cubre la excepción ocasional de un lugar fuera de Jujuy    |
| latitud                | decimal(9,6)    | obligatoria, entre -90 y 90                                                     |
| longitud               | decimal(9,6)    | obligatoria, entre -180 y 180                                                   |
| puedeSerOrigenODestino | booleano        | default true; filtra el desplegable de origen/destino del futuro formulario de excursiones |
| puedeSerParada         | booleano        | default true; filtra el desplegable de paradas intermedias                    |
| activo                 | booleano        | baja lógica                                                                     |
| createdAt, updatedAt   | timestamp       |                                                                                  |

`provincia` es texto libre y no una relación con la tabla `Provincia`: esa tabla existe para la procedencia de turistas, un universo abierto, mientras que acá alcanza con anotar el caso ocasional de un lugar fuera de Jujuy.

`latitud` y `longitud` habilitan representar el recorrido de una excursión sobre un mapa interactivo (Leaflet/OpenStreetMap) más adelante.

**Relación:** origen y destino de muchos `Servicio`, y parada de muchos `Parada`.

## Servicio

Excursión o traslado del catálogo. No tiene precio: cada solicitud se cotiza de cero, así que acá no se guarda ninguna tarifa.

| Campo                | Tipo                   | Notas                                                  |
| --------------------- | ----------------------- | ------------------------------------------------------- |
| id                    | uuid                    | PK                                                       |
| nombre                | texto                   |                                                           |
| descripcion           | texto                   |                                                           |
| tipo                  | enum                    | EXCURSION, TRASLADO                                      |
| duracionMinutos       | entero                  | duración estimada (excursión) o tiempo de viaje (traslado) |
| nivelDificultad       | enum, opcional          | FACIL, MODERADA, DIFICIL; obligatorio solo si tipo=EXCURSION |
| origenId              | FK a Lugar              |                                                           |
| destinoId             | FK a Lugar              | distinto de origenId                                      |
| recomendaciones       | texto[]                 |                                                           |
| incluye               | texto[]                 |                                                           |
| noIncluye             | texto[]                 |                                                           |
| actividades           | texto[], opcional       | qué va a hacer el turista durante la excursión            |
| precaucionesSeguridad | texto[], opcional       |                                                           |
| idiomas               | texto[], opcional       | idiomas en los que se puede hacer la excursión             |
| puntoDeEncuentro      | texto, opcional         | texto libre con el lugar de encuentro para la salida       |
| activo                | booleano                | baja lógica                                               |
| createdAt, updatedAt  | timestamp               |                                                           |

Un traslado no admite paradas intermedias ni nivel de dificultad; eso lo valida la capa de servicio, no el esquema.

`actividades`, `precaucionesSeguridad`, `idiomas` y `puntoDeEncuentro` se agregaron después de la carga inicial del catálogo: son opcionales para no romper los servicios ya cargados, y todavía no se muestran en la ficha pública.

**Relación:** N a 1 con `Lugar` dos veces (origen y destino, cada una con su propio nombre de relación porque son dos FK a la misma tabla). 1 a N con `Parada`, con `PreguntaFrecuente`, con `ImagenServicio`, con `Solicitud` y con `Viaje`.

## Parada

Punto intermedio del recorrido de una excursión, en orden. Un traslado no tiene filas acá.

| Campo      | Tipo         | Notas |
| ---------- | ------------ | ----- |
| id         | uuid         | PK    |
| servicioId | FK a Servicio | on delete cascade |
| lugarId    | FK a Lugar    |       |
| orden      | entero       | 1-based, correlativo dentro del servicio |

Unicidad sobre `servicioId` + `orden`.

**Relación:** N a 1 con `Servicio` (en cascada: si se borra el servicio, se borran sus paradas) y N a 1 con `Lugar`.

## PreguntaFrecuente

Preguntas frecuentes de la ficha pública de un servicio.

| Campo      | Tipo         | Notas |
| ---------- | ------------ | ----- |
| id         | uuid         | PK    |
| servicioId | FK a Servicio | on delete cascade |
| pregunta   | texto        |       |
| respuesta  | texto        |       |
| orden      | entero       | 1-based |

Unicidad sobre `servicioId` + `orden`.

**Relación:** N a 1 con `Servicio`, en cascada.

## ImagenServicio

Imágenes que ilustran un servicio. El archivo se guarda en el disco local (`backend/uploads/servicios/`) y acá solo se registra la ruta relativa, nunca la absoluta.

| Campo       | Tipo          | Notas                                             |
| ----------- | ------------- | -------------------------------------------------- |
| id          | uuid          | PK                                                  |
| servicioId  | FK a Servicio | on delete cascade                                   |
| rutaArchivo | texto         | relativa a `uploads/`, ej. `servicios/<uuid>.jpg`   |
| orden       | entero        | 1-based, se reescribe completo al reordenar         |
| esPortada   | booleano      | exactamente una por servicio con imágenes           |
| createdAt   | timestamp     | sin `updatedAt`: no se edita, se borra y se sube otra |

Índice sobre `servicioId`. Sin unicidad sobre `servicioId` + `orden`: el endpoint de reordenar reescribe el conjunto completo en cada llamada.

Dar de baja o borrar un servicio no borra sus archivos ni sus filas de `ImagenServicio`: hoy no existe un borrado físico de `Servicio` (solo baja lógica), así que esto no se ejerce todavía en la práctica.

**Relación:** N a 1 con `Servicio`, en cascada.

---

## Solicitud

Pedido de reserva de un turista para un servicio del catálogo, en una fecha tentativa. Es el punto de entrada del circuito de reservas: nace en `Pendiente` y avanza (o se cancela) a medida que el administrativo la cotiza y el turista responde.

| Campo             | Tipo               | Notas                                                          |
| ----------------- | ------------------- | --------------------------------------------------------------- |
| id                | uuid                | PK                                                               |
| codigo            | texto               | único, formato `SOL-0001`, correlativo (secuencia de Postgres)  |
| servicioId        | FK a Servicio       |                                                                   |
| origen            | enum                | WEB, WHATSAPP, TELEFONO, PRESENCIAL; lo fija el backend, no el formulario |
| estado            | enum                | PENDIENTE, COTIZADA, SENIADA, CONFIRMADA, CANCELADA; default PENDIENTE |
| fechaTentativa    | fecha               | no puede ser anterior a hoy                                      |
| cantidadPasajeros | entero              | 1 a 60; debe coincidir con los pasajeros del array que viajan   |
| modalidad         | enum, opcional      | PRIVADA, COMPARTIDA; se completa recién al cotizar               |
| montoCotizado     | decimal(12,2), opcional | se completa recién al cotizar                                |
| motivoCancelacion | enum, opcional      | DESISTIO, PRECIO, SIN_RESPUESTA, FECHA_VENCIDA, NO_SE_PRESENTO, OTRO; se completa recién al cancelar |
| creadaPorId       | FK a Usuario, opcional | null cuando el origen es WEB; el administrativo que la cargó en cualquier otro caso |
| viajeId           | FK a Viaje, opcional | null hasta que la solicitud se seña: el viaje nace recién en ese momento |
| createdAt, updatedAt | timestamp        |                                                                   |

No tiene `activo`: `CANCELADA` ya es el estado terminal de baja, no hace falta un booleano aparte. Las transiciones de estado están centralizadas en la capa de servicio, no dispersas en cada endpoint; una transición no permitida devuelve 409. `CONFIRMADA` y `CANCELADA` son estados terminales: una vez pagado el saldo no hay vuelta atrás, y una solicitud cancelada no se reactiva.

`viajeId` no tiene `onDelete: Cascade`: un viaje no se borra nunca físicamente, así que no hace falta proteger la referencia con una regla de borrado.

**Relación:** N a 1 con `Servicio`, con `Usuario` (como creadora, opcional) y con `Viaje` (opcional). 1 a N con `Pasajero`, con `HistorialEstadoSolicitud` y con `Pago`.

## Pasajero

Una fila por cada persona del grupo, incluido el titular. Se conserva aunque no viaje (`viaja=false`), porque `cantidadPasajeros` es sobre quienes sí viajan y separar ambos conceptos evita perder el dato de quién integraba el grupo original.

| Campo                 | Tipo            | Notas                                                          |
| --------------------- | ---------------- | ----------------------------------------------------------------- |
| id                    | uuid             | PK                                                                 |
| solicitudId           | FK a Solicitud   | on delete cascade                                                  |
| nombre, apellido      | texto            |                                                                     |
| dni                   | texto            | documento del país de origen, no valida formato argentino          |
| fechaNacimiento       | fecha            | no puede ser futura                                                |
| telefono              | texto, opcional  | obligatorio solo para el titular; se valida en la capa de servicio |
| email                 | texto, opcional  | obligatorio solo para el titular; se valida en la capa de servicio |
| esTitular             | booleano         | default false; exactamente uno en true por solicitud               |
| viaja                 | booleano         | default true; determina si cuenta para `cantidadPasajeros`         |
| nacionalidadPaisId    | FK a Pais        |                                                                     |
| residenciaPaisId      | FK a Pais        |                                                                     |
| residenciaProvinciaId | FK a Provincia, opcional | obligatoria si `residenciaPaisId` es Argentina, null si no |
| createdAt             | timestamp        | sin `updatedAt`: se reemplaza completo al editar la solicitud      |

`nacionalidadPaisId` y `residenciaPaisId` son dos relaciones distintas a `Pais` (una persona puede ser de una nacionalidad y vivir en otro país), por eso llevan nombre de relación propio.

**Relación:** N a 1 con `Solicitud` (en cascada), con `Pais` dos veces (nacionalidad y residencia) y con `Provincia` una vez, opcional.

## HistorialEstadoSolicitud

Una fila por cada transición de estado de una solicitud, incluida la creación. Sin esta tabla se pierde para siempre el tiempo que estuvo cotizada, el tiempo hasta la seña y la fecha exacta de cancelación.

| Campo       | Tipo           | Notas                                                        |
| ----------- | --------------- | -------------------------------------------------------------- |
| id          | uuid            | PK                                                               |
| solicitudId | FK a Solicitud  | on delete cascade                                                |
| estado      | enum            | el estado al que se transicionó                                 |
| usuarioId   | FK a Usuario, opcional | null cuando la transición la originó el turista (alta pública) |
| createdAt   | timestamp       | es la fecha y hora de la transición; no se actualiza, no hay `updatedAt` |

No tiene un campo `fecha` separado de `createdAt`: la fila nace en el momento exacto de la transición y nunca se modifica.

**Relación:** N a 1 con `Solicitud` (en cascada) y con `Usuario`, opcional.

## Pago

Registro de un cobro parcial (seña) o del saldo de una solicitud. El alta de estas filas depende de `Viaje` y todavía no tiene un endpoint propio (llega en la etapa que implemente la acción de señar); la tabla existe desde ya porque el circuito de reservas la referencia.

| Campo           | Tipo            | Notas                          |
| --------------- | ---------------- | --------------------------------- |
| id              | uuid             | PK                                 |
| solicitudId     | FK a Solicitud   | on delete cascade                  |
| tipo            | enum             | SENIA, SALDO                       |
| monto           | decimal(12,2)    | valor propio, no derivado de `montoCotizado` |
| fecha           | fecha            | día del cobro                      |
| registradoPorId | FK a Usuario     | obligatorio: no hay alta de pago sin administrativo autenticado |
| createdAt       | timestamp        |                                    |

**Relación:** N a 1 con `Solicitud` (en cascada) y con `Usuario` (quien lo registró).

## Viaje

Instancia concreta de un servicio en una fecha determinada. Nace cuando una solicitud se seña (esa acción todavía no está implementada); por ahora la tabla solo se consulta desde los endpoints de disponibilidad.

| Campo         | Tipo            | Notas                                                       |
| ------------- | ---------------- | ------------------------------------------------------------ |
| id            | uuid             | PK                                                            |
| servicioId    | FK a Servicio    |                                                                |
| fecha         | fecha            |                                                                |
| modalidad     | enum             | PRIVADA, COMPARTIDA — la que se acordó con el turista         |
| estado        | enum             | PROGRAMADO, REALIZADO, CANCELADO; default PROGRAMADO          |
| observaciones | texto, opcional  |                                                                |
| createdAt, updatedAt | timestamp |                                                                |

Un viaje **privado** admite una única solicitud aunque le sobren asientos; uno **compartido** admite varias mientras la suma de sus pasajeros no supere la capacidad asignada. Esa regla no la expresa el esquema: la valida la capa de servicio al momento de señar.

**Relación:** N a 1 con `Servicio`. 1 a N con `Solicitud` y con `AsignacionVehiculo`.

## AsignacionVehiculo

Vínculo entre un viaje, un vehículo y un conductor. Un viaje puede tener más de una fila acá (más de un vehículo asignado), cada una con su propio conductor.

| Campo       | Tipo         | Notas             |
| ----------- | ------------ | ------------------ |
| id          | uuid         | PK                 |
| viajeId     | FK a Viaje   | on delete cascade  |
| vehiculoId  | FK a Vehiculo |                   |
| conductorId | FK a Conductor |                 |

Unicidad sobre `viajeId` + `vehiculoId`: un mismo vehículo no puede asignarse dos veces al mismo viaje.

Un vehículo o un conductor no pueden estar asignados a dos viajes en estado `PROGRAMADO` de la misma fecha; esa verificación no la expresa el esquema (depende de la fecha del viaje al que apunta la asignación) y vive centralizada en la capa de servicio.

**Relación:** N a 1 con `Viaje` (en cascada: si se borrara un viaje —cosa que no ocurre en la práctica—, se borrarían sus asignaciones), con `Vehiculo` y con `Conductor`.

---

## Relaciones vigentes

```
Pais 1─N Provincia
Lugar 1─N Servicio (como origen)
Lugar 1─N Servicio (como destino)
Lugar 1─N Parada
Servicio 1─N Parada
Servicio 1─N PreguntaFrecuente
Servicio 1─N ImagenServicio
Servicio 1─N Solicitud
Servicio 1─N Viaje
Usuario 1─N Solicitud (como creadora, opcional)
Viaje 1─N Solicitud (opcional)
Viaje 1─N AsignacionVehiculo
Vehiculo 1─N AsignacionVehiculo
Conductor 1─N AsignacionVehiculo
Solicitud 1─N Pasajero
Solicitud 1─N HistorialEstadoSolicitud
Solicitud 1─N Pago
Usuario 1─N HistorialEstadoSolicitud (opcional)
Usuario 1─N Pago
Pais 1─N Pasajero (como nacionalidad)
Pais 1─N Pasajero (como residencia)
Provincia 1─N Pasajero (opcional)
```

---

## Qué falta y por qué no está

El catálogo (`Lugar`, `Servicio`, `Parada`, `PreguntaFrecuente`, `ImagenServicio`), el circuito de reservas (`Solicitud`, `Pasajero`, `HistorialEstadoSolicitud`, `Pago`) y el esquema de operación (`Viaje`, `AsignacionVehiculo`) están completos. Lo que falta no es esquema sino lógica: la acción de señar (que crea el viaje y sus asignaciones), el registro de `Pago`, y el panel de `viaje` en el frontend. `Configuracion` guarda los umbrales de los listados de seguimiento y todavía no existe.
