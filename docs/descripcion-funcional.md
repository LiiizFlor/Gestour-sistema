# Sistema web de gestión de excursiones y traslados

Descripción funcional consolidada.

---

## 1. Propósito

El sistema es una aplicación web para una agencia de turismo que comercializa dos tipos de servicios: excursiones y traslados. Cubre dos necesidades distintas. Hacia afuera, ofrece al turista un catálogo consultable y un canal para solicitar un servicio. Hacia adentro, le da a la agencia el soporte para gestionar esas solicitudes, organizar la flota y el personal operativo, y medir el negocio.

El desarrollo prioriza el circuito de excursiones. Los traslados comparten el mismo flujo y se terminarán de definir más adelante.

## 2. Stack y entorno

El backend está construido con Node y TypeScript sobre Express, usando Prisma como ORM sobre PostgreSQL. El frontend es una aplicación React con TypeScript y Tailwind CSS. El sistema corre en entorno local para la defensa, sin despliegue en la nube. Las imágenes de las excursiones se almacenan en el sistema de archivos de la máquina local, guardándose en la base únicamente la ruta relativa al archivo. Los mapas se renderizan con Leaflet sobre cartografía de OpenStreetMap.

## 3. Actores

**El turista** accede al ámbito público del sistema sin autenticarse ni crear una cuenta. Consulta el catálogo y solicita servicios dejando sus datos en el momento de la solicitud.

**El administrativo** accede mediante login al panel de gestión. Se ocupa de la operación diaria: administra el catálogo de servicios, la flota, los conductores, la programación de viajes y el ciclo completo de las solicitudes de reserva. No tiene acceso a la sección de reportes.

**El propietario** es el rol de mayor jerarquía y tiene acceso total. Puede hacer todo lo que hace el administrativo y además es el único que accede a los reportes estratégicos del negocio.

## 4. Catálogo de servicios

### Excursiones

Cada excursión se define con su nombre, descripción, duración estimada, nivel de dificultad, recomendaciones al pasajero, y las imágenes que la ilustran.

Define además su hoja de ruta: un lugar de origen, un destino final y una secuencia ordenada de paradas intermedias. Cada parada corresponde a un punto geográfico con sus coordenadas, de modo que el recorrido completo pueda representarse sobre un mapa interactivo en la ficha pública de la excursión. Por ejemplo, el trayecto San Salvador de Jujuy – La Quiaca contempla paradas en Tilcara, Humahuaca y otros puntos de interés turístico.

El catálogo de lugares comprende exclusivamente la geografía operativa de la agencia: localidades y parajes de Jujuy que funcionan como origen, destino o parada. No se usa para registrar de dónde provienen los turistas, que es un universo abierto y se resuelve con catálogos aparte.

### Traslados

Son servicios de transporte punto a punto, más simples que una excursión. No tienen recorrido con paradas intermedias: se definen con un origen, un destino y un tiempo estimado de viaje.

### Precios

**El catálogo público no muestra precios.** Es una política comercial de la agencia: el costo se asigna y se comunica caso por caso durante la gestión de la solicitud. No existen tampoco tarifas base internas de referencia. Cada solicitud se cotiza de cero y el precio queda registrado únicamente en esa solicitud.

## 5. Flota de vehículos

El sistema mantiene el registro de las unidades de transporte de la agencia. Cada unidad se identifica por su dominio y guarda marca, modelo, tipo de unidad (auto, camioneta, minibús), capacidad de pasajeros, equipamiento técnico y la fecha de su último service. No se lleva historial de mantenimiento ni estados intermedios de taller: la fecha de último service es el único dato de mantenimiento que se registra.

## 6. Conductores

El sistema mantiene el registro del personal operativo con sus datos de contacto y su tipo de licencia habilitante. El conductor es una entidad autónoma: no tiene vínculo fijo con ninguna unidad de la flota.

## 7. Viajes

El viaje es la pieza operativa central del sistema y conviene no confundirlo con el servicio del catálogo.

Una excursión o un traslado son definiciones genéricas: describen qué se ofrece, pero no ocurren en ninguna fecha en particular. El viaje, en cambio, es la instancia concreta de uno de esos servicios: tiene una fecha determinada, tiene vehículos y conductores asignados, y agrupa una o varias solicitudes de reserva.

### Modalidad

La agencia no vende asientos en salidas preestablecidas. El turista indica la fecha que le conviene y el administrativo negocia con él las condiciones del viaje por WhatsApp. Lo que se negocia no es qué unidad le toca, sino en qué modalidad viaja.

En **modalidad privada** el grupo viaja solo, sin compartir el vehículo con otros pasajeros. Si el grupo excede la capacidad de una unidad, se asignan tantas como sean necesarias. Un grupo de seis personas puede viajar en dos autos de cuatro plazas, o en una unidad de mayor capacidad si la agencia dispone de ella.

En **modalidad compartida** el grupo ocupa asientos de un vehículo de mayor capacidad que también transporta a otros turistas que realizan el mismo recorrido en la misma fecha. El precio por pasajero es menor.

La modalidad acordada se registra en la solicitud junto con el precio cotizado, ya que es lo que el turista efectivamente aceptó. La asignación concreta de vehículo y conductor es una decisión posterior y estrictamente operativa, que puede modificarse sin afectar lo acordado con el turista.

### Creación del viaje

El viaje se crea cuando el turista seña. Hasta ese momento la solicitud no compromete recursos operativos: está en conversación, se cotiza y se negocia. Al registrarse la seña el compromiso se vuelve firme y el administrativo realiza la organización logística.

Si la solicitud es de modalidad **privada**, se crea un viaje exclusivo para ella, con los vehículos y conductores que su tamaño requiera. Ese viaje no admite el ingreso de otras solicitudes, aunque conserve asientos libres.

Si la solicitud es de modalidad **compartida**, el administrativo verifica si ya existe un viaje compartido del mismo servicio en la misma fecha con asientos disponibles. De existir, suma la solicitud a ese viaje. De lo contrario, crea uno nuevo, que queda abierto a recibir las solicitudes compartidas que lleguen después mientras haya capacidad.

El viaje registra por lo tanto su propia modalidad, no solo la solicitud: es lo que determina si admite o no nuevos pasajeros.

### Asignación de vehículos y conductores

Vehículos y conductores son entidades independientes y su vínculo se establece viaje por viaje. Un mismo conductor puede manejar unidades distintas según el día, y una misma unidad puede rotar entre conductores. Un viaje puede tener más de un vehículo asignado, cada uno con su conductor.

El sistema asiste al administrativo en este punto, que es donde se concentra la posibilidad de error. Al armar la salida de una solicitud compartida, le muestra los viajes compartidos ya existentes para ese servicio y esa fecha con sus asientos libres, de modo que no cree una salida nueva junto a otra a medio ocupar. Y al asignar vehículo y conductor, le ofrece únicamente los que se encuentran libres en esa fecha, excluyendo los ya comprometidos en otro viaje.

La capacidad total del viaje es la suma de las capacidades de sus unidades asignadas, y constituye el denominador del indicador de ocupación. En los viajes compartidos ese indicador expone cuánta capacidad se está desaprovechando.

## 8. Solicitudes de reserva

### Origen de la solicitud

Una solicitud puede nacer de dos maneras.

Puede entrar por el **formulario público**, cuando el turista explora el catálogo, abre el detalle de una excursión y decide reservarla. En ese caso el sistema marca automáticamente el origen como web, sin intervención de nadie.

O puede cargarla **el administrativo desde el panel**, cuando el contacto llega por WhatsApp, por teléfono o de manera presencial. Este segundo camino es imprescindible: en la práctica, buena parte del contacto con la agencia no pasa por la web, y si el sistema solo aceptara solicitudes nacidas del formulario público quedaría afuera el grueso del negocio. En este caso el administrativo indica por cuál de esos canales llegó el cliente.

El campo de origen nunca se completa a criterio del usuario: lo determina el sistema según la vía de entrada, y solo se ofrece un selector cuando la carga es manual. Esto garantiza que el indicador de canal de captación sea confiable.

### Contenido del formulario

La solicitud registra los datos personales del titular: nombre, apellido, DNI, fecha de nacimiento, teléfono, correo electrónico, nacionalidad y lugar de residencia. Registra los mismos datos básicos de cada acompañante del grupo, incluso en el caso de que el titular no viaje. Indica además la fecha tentativa del servicio y la cantidad de pasajeros.

La procedencia de cada persona se captura en dos dimensiones que no necesariamente coinciden: la **nacionalidad**, que es de dónde es, y la **residencia**, que es dónde vive. Un ciudadano venezolano radicado desde hace años en Buenos Aires tiene nacionalidad venezolana y residencia argentina. Ambas se eligen de un catálogo cerrado de países, nunca como texto libre, para que los reportes puedan agruparlas.

La residencia admite un segundo nivel de detalle: si el país elegido es Argentina, el formulario despliega el campo de provincia y su carga es obligatoria. Para cualquier otro país el campo no se muestra y queda vacío. Esa provincia se toma también de un catálogo, no se escribe a mano.

La modalidad no se define en el formulario: surge de la negociación posterior por WhatsApp y se registra en la solicitud junto con el precio, al momento de cotizarla.

### Recepción y gestión de capacidad

Al enviarse, la solicitud se registra automáticamente en el panel administrativo, en la sección **Solicitudes de Reservas**, donde se listan en orden cronológico para su gestión.

El administrativo evalúa la cantidad de pasajeros y organiza los vehículos necesarios para cubrirla. Con esa información decide si acepta la solicitud y le asigna vehículos, si la deja en espera, o si la rechaza por no resultar viable.

### Ciclo de vida

La solicitud atraviesa los siguientes estados:

**Pendiente.** El turista envió la solicitud y todavía no recibió respuesta. Aparece en la cola de solicitudes del administrativo.

**Cotizada.** El administrativo verificó la disponibilidad y definió el precio. La cotización se comunica exclusivamente por WhatsApp. El sistema guarda el monto en la solicitud.

**Señada.** El turista transfirió un adelanto mediante CBU o alias compartido por WhatsApp, y el administrativo registra el pago parcial. Queda un saldo pendiente para el día del servicio.

**Confirmada.** El turista completó el pago total del servicio y el administrativo actualiza el estado. La reserva queda firme.

**Cancelada.** El turista desistió de contratar el servicio, o no completó el pago y no se presentó. La solicitud no se elimina: pasa al listado de canceladas y conserva el motivo de la cancelación, tomado de una lista acotada de opciones.

**La seña no es reintegrable.** Una vez transferido el adelanto, si el turista finalmente no viaja pierde ese monto, cualquiera sea la anticipación con que avise. En consecuencia, una solicitud cancelada que llegó a estar señada representa igualmente un ingreso para la agencia, correspondiente al mes en que la seña se cobró, y así debe computarse en los reportes de facturación. Las solicitudes canceladas que se interrumpieron antes de la seña no generan ingreso alguno.

El sistema no integra pasarela de pagos ni envío de correos electrónicos. Toda la comunicación con el turista, incluidas la cotización y los datos bancarios para la transferencia, ocurre por fuera del sistema a través de WhatsApp. El sistema registra los hechos, no los ejecuta.

### Seguimiento operativo del ciclo de vida

Una solicitud puede quedar detenida en un estado intermedio por dos motivos muy distintos, y el sistema los trata por separado porque se resuelven de maneras diferentes.

Un motivo es la **demora en responder**: la agencia recibió una solicitud y todavía no hizo su parte. Se mide desde que la solicitud entró en su estado actual, y es un problema de gestión interna, independientemente de cuán lejos esté la fecha del servicio.

El otro es la **proximidad de la salida**: el servicio está por prestarse y el pago todavía no está completo. Se mide hacia la fecha del viaje, sin importar hace cuánto ingresó la solicitud.

El panel del administrativo presenta ambos como listados de seguimiento:

**Pendientes sin cotizar.** Solicitudes que aún no recibieron precio, ordenadas de mayor a menor antigüedad, con los días transcurridos desde su ingreso a la vista.

**Cotizadas sin respuesta.** Solicitudes con precio comunicado que no avanzaron a seña, ordenadas por días transcurridos desde la cotización. El umbral es más amplio que el anterior, ya que el tiempo depende de la decisión del turista y no de la agencia.

**Salidas próximas con pago incompleto.** Solicitudes en estado señada cuya fecha de servicio se aproxima, ordenadas por fecha de salida ascendente. Muestra las horas restantes hasta la salida y el saldo pendiente de cobro, entendido como el monto cotizado menos lo ya señado. Es la herramienta de cobranza del administrativo.

**Señadas con fecha vencida.** Solicitudes en estado señada cuya fecha de servicio ya pasó sin que nadie las haya cerrado. No es un desenlace del ciclo de vida sino una tarea sin terminar: lo más frecuente es que el turista haya viajado y abonado el saldo el día de la salida, y que el cobro no se haya registrado en el sistema, con lo cual el reporte de saldo pendiente muestra dinero que en realidad ya ingresó. El listado funciona como recordatorio para que el administrativo defina qué ocurrió con cada caso, que solo puede terminar de dos maneras: en confirmada, si el turista viajó y completó el pago, o en cancelada, si no viajó, en cuyo caso la agencia retiene la seña.

Los listados no se acotan por rangos de fecha del tipo "última semana" o "últimos quince días". Un rango fijo oculta justamente el caso más grave, que es la solicitud más antigua. El ordenamiento por antigüedad, con el dato temporal visible en cada fila, cumple la misma función sin esconder nada.

Cada fila incorpora un indicador de urgencia en columna propia, representado como un punto de color: neutro dentro del plazo normal, amarillo al superar el primer umbral y rojo al superar el segundo. El color nunca es el único portador de la información: junto al punto se muestra siempre el dato numérico correspondiente —días transcurridos u horas restantes—, de modo que la lectura sea igualmente precisa para quien no distinga colores. No se colorea la fila completa, porque reduce la legibilidad del texto y satura la pantalla cuando hay muchos casos críticos simultáneos.

Todos los umbrales que rigen estos listados son valores de configuración del sistema y no constantes escritas dentro de las consultas, dado que son criterios comerciales sujetos a revisión.

El sistema señala; la decisión es del usuario. Ninguna solicitud cambia de estado por vencimiento automático. Cuando una solicitud debe cerrarse por falta de respuesta del turista o por haber vencido la fecha del servicio, el administrativo ejecuta la acción de cancelación de manera explícita, seleccionando el motivo correspondiente. De este modo toda transición de estado queda registrada como la decisión de una persona identificable, y el historial conserva su valor como fuente de los indicadores de tiempo.

El cálculo de la antigüedad en estado cotizada requiere conocer la fecha de la transición a ese estado, no la de creación de la solicitud. Depende por lo tanto del historial de cambios de estado descripto más adelante, que deja así de ser una estructura útil solo para los reportes del propietario y pasa a sostener la operación diaria del administrativo.

## 9. Reportes estratégicos

Sección de acceso exclusivo del propietario.

**Embudo de conversión.** Solicitudes ingresadas por mes y su distribución entre estados. De ahí se derivan la tasa de conversión de solicitud a reserva confirmada, la tasa de caída posterior a la cotización, y el tiempo promedio que demora el administrativo en cotizar. Este último se calcula únicamente sobre las solicitudes de origen web, ya que las cargadas manualmente suelen ingresar con el precio ya acordado y distorsionarían la medición.

**Ingresos.** Monto total cotizado, monto señado y monto cobrado por mes. La diferencia entre lo señado y lo confirmado expone el saldo pendiente de cobro. Se suma el ticket promedio por pasajero y por excursión, junto con la dispersión de precios de un mismo servicio, que permite detectar cotizaciones fuera de rango.

**Estacionalidad.** Solicitudes y pasajeros por mes para identificar temporada alta y baja, anticipación promedio entre la fecha de solicitud y la fecha tentativa del servicio, y distribución por día de la semana.

**Producto.** Ranking de excursiones por cantidad de solicitudes, por pasajeros transportados y por ingresos generados.

**Operación y flota.** Ocupación, entendida como pasajeros transportados sobre capacidad total asignada. Viajes por vehículo, servicios por conductor, y unidades con service vencido o próximo a vencer.

**Perfil del turista.** Distribución por nacionalidad y, por separado, por país y provincia de residencia. La nacionalidad indica de qué mercados proviene la demanda; la residencia explica desde dónde se traslada la gente y es la que se usa como corte secundario. Se suman la composición etaria a partir de las fechas de nacimiento y el tamaño promedio de grupo.

**Canal de captación.** Distribución de solicitudes según su origen: web, WhatsApp, teléfono o presencial.

## 10. Datos que el modelo debe sostener

Para que los reportes sean posibles, hay decisiones de persistencia que deben tomarse desde el inicio del desarrollo.

La solicitud no debe guardar únicamente su estado actual, sino el **historial completo de cambios de estado**, con la fecha y hora de cada transición y el usuario que la ejecutó. Sin ese historial se pierden de forma irrecuperable el tiempo de cotización, el tiempo hasta la seña y la fecha de cancelación.

El monto de la seña se guarda como valor propio, independiente del monto total, y no derivado de él. El motivo de cancelación se toma de una lista acotada de opciones y no se captura como texto libre, de modo que sea agregable en un reporte. Toda tabla registra su fecha de creación.

Del pasajero se conservan fecha de nacimiento, nacionalidad y residencia. La nacionalidad y el país de residencia se refieren a un catálogo cerrado de países; la provincia de residencia, a un catálogo de provincias que solo se completa cuando el país es Argentina. Del viaje se conservan los vehículos asignados, cuya capacidad sumada constituye el denominador del indicador de ocupación.

## 11. Fuera de alcance

El sistema no envía correos electrónicos, no integra pasarela de pagos y no se comunica automáticamente con WhatsApp. No registra costos operativos —combustible, peajes, honorarios de conductor, entradas—, por lo cual no puede calcular rentabilidad ni margen, solo facturación.

Tampoco contempla, en esta etapa, la cancelación originada por la propia agencia —desperfecto mecánico, corte de ruta, condiciones climáticas adversas— ni los mecanismos de reprogramación o devolución que tal situación requeriría. Toda cancelación registrada se asume originada por el turista, y por lo tanto sujeta a la regla de no reintegro de la seña.

## 12. Consideración sobre los datos de prueba

Un panel de reportes sobre una base vacía no es demostrable. El seed de datos debe generar varios cientos de solicitudes distribuidas a lo largo de uno o dos años, con estacionalidad realista para la Quebrada de Humahuaca, proporciones creíbles entre estados y una evolución de precios acorde a la inflación del período.

## 13. Puntos pendientes de definición

Los siguientes aspectos quedaron identificados y aún no resueltos:

**Distribución de pasajeros entre unidades.** Cuando un viaje tiene más de un vehículo, resta definir si el sistema controla únicamente que la capacidad total alcance, o si debe registrar qué pasajero viaja en qué unidad.

**Estados del viaje.** Resta definir el ciclo de vida propio del viaje, presumiblemente programado, realizado y cancelado.

**Cancelación de la única solicitud de un viaje.** Resta definir qué ocurre con un viaje cuyo último pasajero cancela: si el viaje se cancela junto con ella o permanece disponible para recibir nuevas solicitudes.

**Traslados.** El circuito de traslados comparte formulario y flujo con las excursiones, pero sus particularidades no fueron desarrolladas.
