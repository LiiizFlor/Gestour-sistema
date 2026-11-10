import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const USUARIOS = [
  {
    nombre: "Propietario",
    apellido: "Gestour",
    email: "propietario@gestour.com.ar",
    password: "Propietario123!",
    rol: "PROPIETARIO" as const,
  },
  {
    nombre: "Administrativo",
    apellido: "Gestour",
    email: "administrativo@gestour.com.ar",
    password: "Administrativo123!",
    rol: "ADMINISTRATIVO" as const,
  },
];

const PAISES = [
  "Afganistán", "Albania", "Alemania", "Andorra", "Angola", "Antigua y Barbuda",
  "Arabia Saudita", "Argelia", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaiyán", "Bahamas", "Baréin", "Bangladés", "Barbados", "Bélgica", "Belice",
  "Benín", "Bielorrusia", "Birmania (Myanmar)", "Bolivia", "Bosnia y Herzegovina",
  "Botsuana", "Brasil", "Brunéi", "Bulgaria", "Burkina Faso", "Burundi", "Bután",
  "Cabo Verde", "Camboya", "Camerún", "Canadá", "Catar", "Chad", "Chile", "China",
  "Chipre", "Ciudad del Vaticano", "Colombia", "Comoras", "Corea del Norte",
  "Corea del Sur", "Costa de Marfil", "Costa Rica", "Croacia", "Cuba", "Dinamarca",
  "Dominica", "Ecuador", "Egipto", "El Salvador", "Emiratos Árabes Unidos",
  "Eritrea", "Eslovaquia", "Eslovenia", "España", "Estados Unidos", "Estonia",
  "Esuatini", "Etiopía", "Filipinas", "Finlandia", "Fiyi", "Francia", "Gabón",
  "Gambia", "Georgia", "Ghana", "Granada", "Grecia", "Guatemala", "Guyana",
  "Guinea", "Guinea-Bisáu", "Guinea Ecuatorial", "Haití", "Honduras", "Hungría",
  "India", "Indonesia", "Irak", "Irán", "Irlanda", "Islandia", "Islas Marshall",
  "Islas Salomón", "Israel", "Italia", "Jamaica", "Japón", "Jordania",
  "Kazajistán", "Kenia", "Kirguistán", "Kiribati", "Kuwait", "Laos", "Lesoto",
  "Letonia", "Líbano", "Liberia", "Libia", "Liechtenstein", "Lituania",
  "Luxemburgo", "Macedonia del Norte", "Madagascar", "Malasia", "Malaui",
  "Maldivas", "Malí", "Malta", "Marruecos", "Mauricio", "Mauritania", "México",
  "Micronesia", "Moldavia", "Mónaco", "Mongolia", "Montenegro", "Mozambique",
  "Namibia", "Nauru", "Nepal", "Nicaragua", "Níger", "Nigeria", "Noruega",
  "Nueva Zelanda", "Omán", "Países Bajos", "Pakistán", "Palaos", "Panamá",
  "Papúa Nueva Guinea", "Paraguay", "Perú", "Polonia", "Portugal", "Reino Unido",
  "República Centroafricana", "República Checa", "República del Congo",
  "República Democrática del Congo", "República Dominicana", "Ruanda", "Rumania",
  "Rusia", "Samoa", "San Cristóbal y Nieves", "San Marino",
  "San Vicente y las Granadinas", "Santa Lucía", "Santo Tomé y Príncipe",
  "Senegal", "Serbia", "Seychelles", "Sierra Leona", "Singapur", "Siria",
  "Somalia", "Sri Lanka", "Sudáfrica", "Sudán", "Sudán del Sur", "Suecia",
  "Suiza", "Surinam", "Tailandia", "Tanzania", "Tayikistán", "Timor Oriental",
  "Togo", "Tonga", "Trinidad y Tobago", "Túnez", "Turkmenistán", "Turquía",
  "Tuvalu", "Ucrania", "Uganda", "Uruguay", "Uzbekistán", "Vanuatu", "Venezuela",
  "Vietnam", "Yemen", "Yibuti", "Zambia", "Zimbabue",
];

function diasDesdeHoy(dias: number): Date {
  const fecha = new Date();
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha;
}

interface ConductorSeed {
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  tipoLicencia: string;
  email?: string;
  vencimientoOffsetDias: number;
  activo: boolean;
}

// Los vencimientos se calculan como offsets desde la fecha en que corre el
// seed, no como fechas fijas, para que "vencida" y "por vencer en 30 días"
// sigan siendo ciertos sin importar cuándo se ejecute.
const CONDUCTORES: ConductorSeed[] = [
  // Licencia ya vencida
  { nombre: "Carlos", apellido: "Fernández", dni: "25133456", telefono: "03884601001", tipoLicencia: "D1", email: "carlos.fernandez@gmail.com", vencimientoOffsetDias: -400, activo: true },
  { nombre: "Miguel", apellido: "Gómez", dni: "26344521", telefono: "03884601002", tipoLicencia: "D2", email: "miguel.gomez@gmail.com", vencimientoOffsetDias: -120, activo: true },
  { nombre: "Jorge", apellido: "Rodríguez", dni: "27455678", telefono: "03884601003", tipoLicencia: "D3", email: "jorge.rodriguez@gmail.com", vencimientoOffsetDias: -15, activo: false },
  // Licencia por vencer dentro de 30 días
  { nombre: "Roberto", apellido: "Sánchez", dni: "28566789", telefono: "03884601004", tipoLicencia: "E1", email: "roberto.sanchez@gmail.com", vencimientoOffsetDias: 5, activo: true },
  { nombre: "Daniel", apellido: "Romero", dni: "29677890", telefono: "03884601005", tipoLicencia: "D1", email: "daniel.romero@gmail.com", vencimientoOffsetDias: 15, activo: true },
  { nombre: "Alejandro", apellido: "Torres", dni: "30788901", telefono: "03884601006", tipoLicencia: "D2", email: "alejandro.torres@gmail.com", vencimientoOffsetDias: 28, activo: false },
  // Vencimiento lejano
  { nombre: "Sergio", apellido: "Flores", dni: "31899012", telefono: "03884601007", tipoLicencia: "D3", email: "sergio.flores@gmail.com", vencimientoOffsetDias: 400, activo: true },
  { nombre: "Pablo", apellido: "Acosta", dni: "32900123", telefono: "03884601008", tipoLicencia: "E1", vencimientoOffsetDias: 450, activo: true },
  { nombre: "Diego", apellido: "Benítez", dni: "33011234", telefono: "03884601009", tipoLicencia: "D1", email: "diego.benitez@gmail.com", vencimientoOffsetDias: 500, activo: true },
  { nombre: "Mario", apellido: "Cruz", dni: "34122345", telefono: "03884601010", tipoLicencia: "D2", email: "mario.cruz@gmail.com", vencimientoOffsetDias: 550, activo: false },
  { nombre: "Héctor", apellido: "Medina", dni: "35233456", telefono: "03884601011", tipoLicencia: "D3", vencimientoOffsetDias: 600, activo: true },
  { nombre: "Rubén", apellido: "Herrera", dni: "36344567", telefono: "03884601012", tipoLicencia: "E1", email: "ruben.herrera@gmail.com", vencimientoOffsetDias: 650, activo: true },
  { nombre: "Marcela", apellido: "Juárez", dni: "37455678", telefono: "03884601013", tipoLicencia: "D1", email: "marcela.juarez@gmail.com", vencimientoOffsetDias: 700, activo: true },
  { nombre: "Silvia", apellido: "Aguirre", dni: "38566789", telefono: "03884601014", tipoLicencia: "D2", vencimientoOffsetDias: 750, activo: true },
  { nombre: "Adriana", apellido: "Paz", dni: "39677890", telefono: "03884601015", tipoLicencia: "D3", email: "adriana.paz@gmail.com", vencimientoOffsetDias: 800, activo: false },
  { nombre: "Raúl", apellido: "Ibáñez", dni: "40788901", telefono: "03884601016", tipoLicencia: "E1", email: "raul.ibanez@gmail.com", vencimientoOffsetDias: 850, activo: true },
  { nombre: "Fernando", apellido: "Quiroga", dni: "41899012", telefono: "03884601017", tipoLicencia: "D1", email: "fernando.quiroga@gmail.com", vencimientoOffsetDias: 900, activo: true },
  { nombre: "Ricardo", apellido: "Villalba", dni: "42900123", telefono: "03884601018", tipoLicencia: "D2", email: "ricardo.villalba@gmail.com", vencimientoOffsetDias: 950, activo: true },
  { nombre: "Gustavo", apellido: "Cabrera", dni: "43011234", telefono: "03884601019", tipoLicencia: "D3", email: "gustavo.cabrera@gmail.com", vencimientoOffsetDias: 1000, activo: false },
  { nombre: "Walter", apellido: "Sosa", dni: "44122345", telefono: "03884601020", tipoLicencia: "E1", email: "walter.sosa@gmail.com", vencimientoOffsetDias: 1100, activo: true },
];

interface VehiculoSeed {
  dominio: string;
  marca: string;
  modelo: string;
  tipo: "AUTO" | "CAMIONETA" | "MINIBUS" | "TRAFIC";
  capacidadPasajeros: number;
  serviceOffsetDias: number | null;
  activo: boolean;
}

// El último service se calcula como offset desde la fecha en que corre el
// seed (igual que con las licencias de conductor), para que "al día",
// "vencido" y "sin registrar" sigan siendo ciertos sin importar cuándo se
// ejecute. Dominios mezclando formato viejo (3 letras + 3 números) y nuevo
// (2 letras + 3 números + 2 letras).
const VEHICULOS: VehiculoSeed[] = [
  // Autos (8) — 4 plazas
  { dominio: "ABC123", marca: "Toyota", modelo: "Etios", tipo: "AUTO", capacidadPasajeros: 4, serviceOffsetDias: -10, activo: true },
  { dominio: "AB123CD", marca: "Chevrolet", modelo: "Onix", tipo: "AUTO", capacidadPasajeros: 4, serviceOffsetDias: -200, activo: true },
  { dominio: "DEF456", marca: "Toyota", modelo: "Etios", tipo: "AUTO", capacidadPasajeros: 4, serviceOffsetDias: -95, activo: true },
  { dominio: "EF456GH", marca: "Chevrolet", modelo: "Onix", tipo: "AUTO", capacidadPasajeros: 4, serviceOffsetDias: null, activo: true },
  { dominio: "GHI789", marca: "Toyota", modelo: "Etios", tipo: "AUTO", capacidadPasajeros: 4, serviceOffsetDias: -110, activo: false },
  { dominio: "IJ789KL", marca: "Chevrolet", modelo: "Onix", tipo: "AUTO", capacidadPasajeros: 4, serviceOffsetDias: -30, activo: true },
  { dominio: "JKL012", marca: "Toyota", modelo: "Etios", tipo: "AUTO", capacidadPasajeros: 4, serviceOffsetDias: -140, activo: true },
  { dominio: "MN012OP", marca: "Chevrolet", modelo: "Onix", tipo: "AUTO", capacidadPasajeros: 4, serviceOffsetDias: -250, activo: true },
  // Camionetas (4) — 6 a 7 plazas
  { dominio: "MNO345", marca: "Volkswagen", modelo: "Amarok", tipo: "CAMIONETA", capacidadPasajeros: 7, serviceOffsetDias: -120, activo: true },
  { dominio: "QR345ST", marca: "Toyota", modelo: "Hilux", tipo: "CAMIONETA", capacidadPasajeros: 6, serviceOffsetDias: -50, activo: true },
  { dominio: "PQR678", marca: "Volkswagen", modelo: "Amarok", tipo: "CAMIONETA", capacidadPasajeros: 7, serviceOffsetDias: -300, activo: false },
  { dominio: "UV678WX", marca: "Toyota", modelo: "Hilux", tipo: "CAMIONETA", capacidadPasajeros: 6, serviceOffsetDias: -130, activo: true },
  // Trafics (5) — 11 a 15 plazas
  { dominio: "STU901", marca: "Mercedes-Benz", modelo: "Sprinter", tipo: "TRAFIC", capacidadPasajeros: 15, serviceOffsetDias: null, activo: true },
  { dominio: "YZ901AA", marca: "Renault", modelo: "Master", tipo: "TRAFIC", capacidadPasajeros: 13, serviceOffsetDias: -150, activo: true },
  { dominio: "VWX234", marca: "Iveco", modelo: "Daily", tipo: "TRAFIC", capacidadPasajeros: 11, serviceOffsetDias: -60, activo: true },
  { dominio: "BB234CC", marca: "Mercedes-Benz", modelo: "Sprinter", tipo: "TRAFIC", capacidadPasajeros: 14, serviceOffsetDias: -160, activo: false },
  { dominio: "YZA567", marca: "Renault", modelo: "Master", tipo: "TRAFIC", capacidadPasajeros: 12, serviceOffsetDias: -400, activo: true },
  // Minibuses (3) — 19 a 24 plazas
  { dominio: "DD567EE", marca: "Mercedes-Benz", modelo: "LO 915", tipo: "MINIBUS", capacidadPasajeros: 19, serviceOffsetDias: -170, activo: true },
  { dominio: "BCD890", marca: "Mercedes-Benz", modelo: "LO 915", tipo: "MINIBUS", capacidadPasajeros: 22, serviceOffsetDias: -175, activo: true },
  { dominio: "FF890GG", marca: "Mercedes-Benz", modelo: "LO 915", tipo: "MINIBUS", capacidadPasajeros: 24, serviceOffsetDias: -100, activo: false },
];

const PROVINCIAS_ARGENTINAS = [
  "Buenos Aires",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Ciudad Autónoma de Buenos Aires",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego, Antártida e Islas del Atlántico Sur",
  "Tucumán",
];

async function seedPaisesYProvincias() {
  for (const nombre of PAISES) {
    await prisma.pais.upsert({
      where: { nombre },
      update: {},
      create: { nombre },
    });
  }

  // Opción para turistas cuyo país no está en la lista. El backend la
  // devuelve siempre al final del listado de países.
  await prisma.pais.upsert({
    where: { nombre: "Otro" },
    update: {},
    create: { nombre: "Otro" },
  });

  const argentina = await prisma.pais.findUniqueOrThrow({
    where: { nombre: "Argentina" },
  });

  for (const nombre of PROVINCIAS_ARGENTINAS) {
    await prisma.provincia.upsert({
      where: { nombre_paisId: { nombre, paisId: argentina.id } },
      update: {},
      create: { nombre, paisId: argentina.id },
    });
  }
}

async function seedUsuarios() {
  for (const usuario of USUARIOS) {
    const passwordHash = await bcrypt.hash(usuario.password, 10);

    await prisma.usuario.upsert({
      where: { email: usuario.email },
      update: {},
      create: {
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        passwordHash,
        rol: usuario.rol,
      },
    });
  }
}

async function seedConductores() {
  for (const conductor of CONDUCTORES) {
    const data = {
      nombre: conductor.nombre,
      apellido: conductor.apellido,
      dni: conductor.dni,
      telefono: conductor.telefono,
      tipoLicencia: conductor.tipoLicencia,
      email: conductor.email,
      vencimientoLicencia: diasDesdeHoy(conductor.vencimientoOffsetDias),
      activo: conductor.activo,
    };

    await prisma.conductor.upsert({
      where: { dni: conductor.dni },
      update: data,
      create: data,
    });
  }
}

async function seedVehiculos() {
  for (const vehiculo of VEHICULOS) {
    const data = {
      dominio: vehiculo.dominio,
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      tipo: vehiculo.tipo,
      capacidadPasajeros: vehiculo.capacidadPasajeros,
      fechaUltimoService:
        vehiculo.serviceOffsetDias === null ? null : diasDesdeHoy(vehiculo.serviceOffsetDias),
      activo: vehiculo.activo,
    };

    await prisma.vehiculo.upsert({
      where: { dominio: vehiculo.dominio },
      update: data,
      create: data,
    });
  }
}

interface LugarSeed {
  nombre: string;
  provincia?: string;
  latitud: number;
  longitud: number;
  puedeSerOrigenODestino: boolean;
}

// Cabecera de recorrido: pueblos/destinos que la agencia vende como origen o
// destino de una excursión. El resto son paradas intermedias del trayecto
// (miradores, postas históricas, pueblos de paso), con puedeSerOrigenODestino
// en false. Todos admiten puedeSerParada (default true de la tabla).
const LUGARES: LugarSeed[] = [
  { nombre: "San Salvador de Jujuy", latitud: -24.1850, longitud: -65.2995, puedeSerOrigenODestino: true },
  { nombre: "Purmamarca", latitud: -23.7495, longitud: -65.4711, puedeSerOrigenODestino: true },
  { nombre: "Tilcara", latitud: -23.5793, longitud: -65.3865, puedeSerOrigenODestino: true },
  { nombre: "Maimará", latitud: -23.6314, longitud: -65.4111, puedeSerOrigenODestino: true },
  { nombre: "Humahuaca", latitud: -23.2074, longitud: -65.3505, puedeSerOrigenODestino: true },
  { nombre: "Tumbaya", latitud: -23.8384, longitud: -65.4586, puedeSerOrigenODestino: false },
  { nombre: "Volcán", latitud: -23.9219, longitud: -65.4675, puedeSerOrigenODestino: false },
  { nombre: "La Quiaca", latitud: -22.1064, longitud: -65.5985, puedeSerOrigenODestino: true },
  { nombre: "Salinas Grandes", latitud: -23.5636, longitud: -65.5657, puedeSerOrigenODestino: true },
  { nombre: "Posta de Hornillos", latitud: -23.4275, longitud: -65.3611, puedeSerOrigenODestino: false },
  { nombre: "Uquía", latitud: -23.1975, longitud: -65.3346, puedeSerOrigenODestino: false },
  { nombre: "Iruya", provincia: "Salta", latitud: -22.8317, longitud: -65.2467, puedeSerOrigenODestino: true },
  { nombre: "Cerro de los Siete Colores", latitud: -23.7460, longitud: -65.4685, puedeSerOrigenODestino: false },
  { nombre: "Termas de Reyes", latitud: -24.1102, longitud: -65.4831, puedeSerOrigenODestino: true },
  { nombre: "Yala", latitud: -24.0967, longitud: -65.4058, puedeSerOrigenODestino: true },
  { nombre: "Parque Nacional Calilegua", latitud: -23.7167, longitud: -64.8667, puedeSerOrigenODestino: true },
  { nombre: "El Hornocal", latitud: -23.1069, longitud: -65.1911, puedeSerOrigenODestino: true },
  { nombre: "Laguna de los Pozuelos", latitud: -22.3833, longitud: -66.0333, puedeSerOrigenODestino: true },
];

async function seedLugares() {
  for (const lugar of LUGARES) {
    const data = {
      nombre: lugar.nombre,
      provincia: lugar.provincia,
      latitud: lugar.latitud,
      longitud: lugar.longitud,
      puedeSerOrigenODestino: lugar.puedeSerOrigenODestino,
    };

    await prisma.lugar.upsert({
      where: { nombre: lugar.nombre },
      update: data,
      create: data,
    });
  }
}

interface ServicioSeed {
  nombre: string;
  descripcion: string;
  tipo: "EXCURSION" | "TRASLADO";
  duracionMinutos: number;
  nivelDificultad: "FACIL" | "MODERADA" | "DIFICIL" | null;
  origen: string;
  destino: string;
  paradas: string[];
  incluye: string[];
  noIncluye: string[];
  recomendaciones: string[];
  actividades?: string[];
  precaucionesSeguridad?: string[];
  idiomas?: string[];
  puntoDeEncuentro?: string;
  preguntasFrecuentes: { pregunta: string; respuesta: string }[];
}

const SERVICIOS: ServicioSeed[] = [
  {
    nombre: "Quebrada de Humahuaca al completo",
    descripcion:
      "Recorrido de día completo por los pueblos más representativos de la Quebrada de Humahuaca, Patrimonio de la Humanidad, con paradas en Purmamarca, Maimará y Tilcara antes de llegar a Humahuaca.",
    tipo: "EXCURSION",
    duracionMinutos: 600,
    nivelDificultad: "FACIL",
    origen: "San Salvador de Jujuy",
    destino: "Humahuaca",
    paradas: ["Purmamarca", "Maimará", "Tilcara"],
    incluye: ["Transporte con aire acondicionado", "Guía bilingüe", "Paradas fotográficas en cada pueblo"],
    noIncluye: ["Almuerzo", "Entradas a museos o sitios arqueológicos", "Bebidas"],
    recomendaciones: ["Llevar protector solar y sombrero", "Usar calzado cómodo para caminar", "Llevar agua"],
    preguntasFrecuentes: [
      { pregunta: "¿Incluye el almuerzo?", respuesta: "No, el almuerzo corre por cuenta del pasajero. Hay opciones gastronómicas en Purmamarca y Tilcara." },
      { pregunta: "¿Es apta para niños?", respuesta: "Sí, es un recorrido en vehículo con paradas cortas, apto para toda la familia." },
      { pregunta: "¿Cuánto dura el viaje?", respuesta: "Aproximadamente 10 horas, incluyendo las paradas." },
    ],
  },
  {
    nombre: "Salinas Grandes",
    descripcion:
      "Excursión al salar más famoso de Jujuy, atravesando la Cuesta de Lipán con parada en Purmamarca antes de llegar al inmenso desierto blanco a más de 3400 metros de altura.",
    tipo: "EXCURSION",
    duracionMinutos: 540,
    nivelDificultad: "MODERADA",
    origen: "San Salvador de Jujuy",
    destino: "Salinas Grandes",
    paradas: ["Purmamarca"],
    incluye: ["Transporte", "Guía", "Parada en Purmamarca"],
    noIncluye: ["Almuerzo", "Actividades opcionales en el salar"],
    recomendaciones: [
      "Llevar abrigo, la temperatura baja considerablemente",
      "Usar anteojos de sol por la reflexión del sol en la sal",
      "Llevar documentación, se cruza un puesto de control",
    ],
    preguntasFrecuentes: [
      { pregunta: "¿Hace frío en las Salinas?", respuesta: "Sí, está a más de 3400 metros de altura y el viento suele ser fuerte. Se recomienda llevar abrigo aunque haga calor en la ciudad." },
      { pregunta: "¿Se puede sentir el apunamiento?", respuesta: "Es posible por la altura. Recomendamos hidratarse bien y evitar comidas pesadas antes de la salida." },
    ],
  },
  {
    nombre: "Pueblos de la Quebrada",
    descripcion:
      "Recorrido de medio día por Tilcara y Uquía, dos de los pueblos con mayor patrimonio arqueológico y colonial de la Quebrada, con destino final en Humahuaca.",
    tipo: "EXCURSION",
    duracionMinutos: 480,
    nivelDificultad: "FACIL",
    origen: "San Salvador de Jujuy",
    destino: "Humahuaca",
    paradas: ["Tilcara", "Uquía"],
    incluye: ["Transporte", "Guía"],
    noIncluye: ["Almuerzo", "Entrada al Pucará de Tilcara"],
    recomendaciones: ["Llevar cámara de fotos", "Ropa liviana y abrigo para la noche"],
    preguntasFrecuentes: [
      { pregunta: "¿Se visita el Pucará de Tilcara?", respuesta: "Se pasa por la zona, pero el ingreso al sitio arqueológico es opcional y no está incluido." },
      { pregunta: "¿Qué hay para ver en Uquía?", respuesta: "La iglesia de Uquía, conocida por sus pinturas de ángeles arcabuceros." },
    ],
  },
  {
    nombre: "Iruya, el pueblo escondido",
    descripcion:
      "Día completo hacia Iruya, cruzando el Abra del Cóndor por un camino de montaña sinuoso, con paradas en Humahuaca y Uquía. Uno de los pueblos más aislados y pintorescos del norte argentino.",
    tipo: "EXCURSION",
    duracionMinutos: 780,
    nivelDificultad: "DIFICIL",
    origen: "San Salvador de Jujuy",
    destino: "Iruya",
    paradas: ["Humahuaca", "Uquía"],
    incluye: ["Transporte en vehículo apto para camino de montaña", "Guía"],
    noIncluye: ["Almuerzo", "Alojamiento"],
    recomendaciones: [
      "Es un día largo de viaje, se recomienda buena predisposición para viajar",
      "Llevar abrigo y medicación personal si se sufre de mareos en camino de montaña",
      "Llevar efectivo, en Iruya no siempre hay conectividad para medios electrónicos",
    ],
    preguntasFrecuentes: [
      { pregunta: "¿Por qué es un día tan largo?", respuesta: "El camino de montaña hasta Iruya, ya en la provincia de Salta, es sinuoso y hay que atravesar el Abra del Cóndor." },
      { pregunta: "¿Hay señal de celular en Iruya?", respuesta: "La cobertura es muy limitada, por eso recomendamos llevar efectivo." },
      { pregunta: "¿Es un viaje exigente físicamente?", respuesta: "No requiere esfuerzo físico, pero sí tolerancia a viajes largos por camino de montaña con curvas." },
    ],
  },
  {
    nombre: "Termas de Reyes y Yala",
    descripcion:
      "Excursión de medio día a las Termas de Reyes, con parada en la Reserva Provincial Potrero de Yala, a pocos kilómetros de la capital jujeña.",
    tipo: "EXCURSION",
    duracionMinutos: 300,
    nivelDificultad: "FACIL",
    origen: "San Salvador de Jujuy",
    destino: "Termas de Reyes",
    paradas: ["Yala"],
    incluye: ["Transporte", "Guía"],
    noIncluye: ["Entrada a las termas", "Almuerzo"],
    recomendaciones: ["Llevar malla y toalla si se va a usar las termas", "Llevar repelente de insectos"],
    preguntasFrecuentes: [
      { pregunta: "¿Está incluida la entrada a las termas?", respuesta: "No, la entrada al complejo termal se abona en el lugar." },
      { pregunta: "¿Qué se ve en Yala?", respuesta: "Se hace una parada en la Reserva Provincial Potrero de Yala, con sus lagunas y vegetación de yungas." },
    ],
  },
  {
    nombre: "Yungas y Parque Nacional Calilegua",
    descripcion:
      "Excursión de día completo a la selva de yungas del Parque Nacional Calilegua, con su vegetación exuberante y gran diversidad de fauna, muy distinta al paisaje árido de la Quebrada.",
    tipo: "EXCURSION",
    duracionMinutos: 660,
    nivelDificultad: "MODERADA",
    origen: "San Salvador de Jujuy",
    destino: "Parque Nacional Calilegua",
    paradas: [],
    incluye: ["Transporte", "Guía naturalista"],
    noIncluye: ["Almuerzo", "Entrada al parque"],
    recomendaciones: [
      "Llevar repelente de insectos",
      "Ropa de manga larga por la vegetación",
      "Calzado cerrado para caminata",
    ],
    preguntasFrecuentes: [
      { pregunta: "¿Qué animales se pueden ver?", respuesta: "Es hábitat de yaguareté, tapir, corzuela y una gran variedad de aves, aunque el avistaje no está garantizado." },
      { pregunta: "¿Se hace trekking?", respuesta: "Sí, hay senderos cortos aptos para la mayoría de las personas." },
    ],
  },
  {
    nombre: "El Hornocal, la Serranía de los Catorce Colores",
    descripcion:
      "Día completo hacia el Hornocal, el mirador de montaña más alto de la Quebrada, con parada en Humahuaca antes de subir por camino de ripio hasta más de 4300 metros para ver la Serranía de los Catorce Colores.",
    tipo: "EXCURSION",
    duracionMinutos: 720,
    nivelDificultad: "DIFICIL",
    origen: "San Salvador de Jujuy",
    destino: "El Hornocal",
    paradas: ["Humahuaca"],
    incluye: ["Transporte en vehículo apto para camino de montaña", "Guía", "Parada en Humahuaca"],
    noIncluye: ["Almuerzo", "Bebidas"],
    recomendaciones: [
      "Llevar abrigo, en el mirador la temperatura es varios grados más baja que en el valle",
      "Llevar medicación para el mal de altura si se sufre habitualmente",
      "Cargar la batería de la cámara: el frío la consume más rápido",
    ],
    actividades: [
      "Recorrido por el pueblo de Humahuaca antes de la subida",
      "Ascenso en vehículo por camino de ripio de montaña",
      "Observación de la Serranía de los Catorce Colores desde los miradores habilitados",
      "Tiempo libre para fotografías en los distintos miradores",
    ],
    precaucionesSeguridad: [
      "No recomendado para personas con afecciones cardíacas o respiratorias graves, por la altura",
      "El camino de ripio tiene curvas cerradas: quienes se marean en la ruta deben medicarse antes de salir",
      "Hidratarse durante todo el ascenso para reducir los síntomas de apunamiento",
      "El viento y la temperatura en el mirador pueden ser intensos incluso en días soleados",
    ],
    idiomas: ["Español", "Inglés"],
    puntoDeEncuentro: "Plaza Belgrano, San Salvador de Jujuy",
    preguntasFrecuentes: [
      { pregunta: "¿A qué altura está el mirador?", respuesta: "El mirador principal del Hornocal está a aproximadamente 4350 metros sobre el nivel del mar." },
      { pregunta: "¿Hay que caminar mucho?", respuesta: "No, el mirador principal queda a pocos metros del estacionamiento. Solo se camina en tramos cortos." },
      { pregunta: "¿Es normal sentirse mal por la altura?", respuesta: "Es común sentir falta de aire o dolor de cabeza leve. Recomendamos hidratarse bien antes y durante la excursión." },
    ],
  },
  {
    nombre: "Laguna de los Pozuelos",
    descripcion:
      "Excursión de día completo a la Reserva Natural Laguna de los Pozuelos, en plena Puna jujeña, uno de los humedales de altura más importantes de Sudamérica y refugio de flamencos australes y otras especies altiplánicas.",
    tipo: "EXCURSION",
    duracionMinutos: 660,
    nivelDificultad: "MODERADA",
    origen: "San Salvador de Jujuy",
    destino: "Laguna de los Pozuelos",
    paradas: ["La Quiaca"],
    incluye: ["Transporte", "Guía especializado en fauna de altura", "Parada en La Quiaca"],
    noIncluye: ["Almuerzo", "Entrada al centro de interpretación"],
    recomendaciones: [
      "Llevar abrigo para toda la jornada, incluso en verano",
      "Llevar prismáticos si se cuenta con ellos, para la observación de aves",
      "Hidratarse bien por la altura",
    ],
    actividades: [
      "Observación de flamencos y aves de la Puna en la costa de la laguna",
      "Recorrido por el centro de interpretación de la reserva",
      "Avistaje de vicuñas y otra fauna altiplánica durante el trayecto",
      "Parada fotográfica en La Quiaca, en la frontera con Bolivia",
    ],
    precaucionesSeguridad: [
      "Es una zona de altiplano a más de 3600 metros de altura: puede producir síntomas de apunamiento",
      "Las temperaturas son bajas durante todo el año, con vientos fuertes en la zona de la laguna",
      "El trayecto es largo: no recomendado para quienes se descompensan fácilmente en viajes prolongados",
    ],
    idiomas: ["Español"],
    puntoDeEncuentro: "Terminal de Ómnibus de San Salvador de Jujuy",
    preguntasFrecuentes: [
      { pregunta: "¿Es probable ver flamencos?", respuesta: "Sí, es uno de los principales sitios de nidificación de flamencos de la región, aunque la cantidad varía según la época del año." },
      { pregunta: "¿Cuánto se camina en la reserva?", respuesta: "Se hacen recorridos cortos y accesibles alrededor del centro de interpretación y la costa de la laguna." },
      { pregunta: "¿Hace mucho frío?", respuesta: "Sí, las temperaturas en la Puna son bajas todo el año. Se recomienda llevar abrigo incluso en verano." },
    ],
  },
  {
    nombre: "Tilcara y el Pucará",
    descripcion:
      "Excursión de medio día a Tilcara, uno de los pueblos con mayor identidad cultural de la Quebrada, con tiempo para recorrer su casco histórico, su feria de artesanías y el cerro del Pucará.",
    tipo: "EXCURSION",
    duracionMinutos: 300,
    nivelDificultad: "FACIL",
    origen: "San Salvador de Jujuy",
    destino: "Tilcara",
    paradas: ["Purmamarca"],
    incluye: ["Transporte", "Guía", "Parada en Purmamarca"],
    noIncluye: ["Almuerzo", "Entrada al Pucará de Tilcara"],
    recomendaciones: ["Llevar protector solar y sombrero", "Llevar efectivo para la feria de artesanías"],
    actividades: [
      "Recorrido por el casco histórico y las calles empedradas de Tilcara",
      "Visita a la feria de artesanías del pueblo",
      "Subida al Pucará de Tilcara (sitio arqueológico), de forma opcional",
      "Tiempo libre para almorzar en el pueblo",
    ],
    precaucionesSeguridad: [
      "El acceso al Pucará implica una caminata con pendiente: usar calzado cerrado y cómodo",
      "La radiación solar es alta durante todo el año, usar protección adecuada",
    ],
    idiomas: ["Español", "Inglés"],
    puntoDeEncuentro: "Parque San Martín, San Salvador de Jujuy",
    preguntasFrecuentes: [
      { pregunta: "¿Está incluida la entrada al Pucará?", respuesta: "No, el ingreso al sitio arqueológico se abona en el lugar." },
      { pregunta: "¿Cuánto tiempo libre hay en el pueblo?", respuesta: "Aproximadamente dos horas para recorrer la feria de artesanías y almorzar." },
    ],
  },
  {
    nombre: "Maimará y la Paleta del Pintor",
    descripcion:
      "Excursión de medio día a Maimará, un pueblo pequeño de la Quebrada conocido por la Paleta del Pintor: el cerro multicolor que se ve desde su cementerio, uno de los miradores más fotografiados de la zona.",
    tipo: "EXCURSION",
    duracionMinutos: 270,
    nivelDificultad: "FACIL",
    origen: "San Salvador de Jujuy",
    destino: "Maimará",
    paradas: ["Volcán"],
    incluye: ["Transporte", "Guía"],
    noIncluye: ["Almuerzo", "Entradas a museos"],
    recomendaciones: ["Llevar protector solar y agua", "Llevar efectivo para la feria de artesanías"],
    actividades: [
      "Vista panorámica de la Paleta del Pintor desde el mirador del cementerio",
      "Recorrido por el pueblo de Maimará y su feria de artesanías",
      "Fotografías del cerro multicolor que da nombre al paraje",
      "Parada en el pueblo de Volcán durante el trayecto",
    ],
    precaucionesSeguridad: [
      "El acceso al mirador del cementerio tiene una subida con escalones irregulares: usar calzado cerrado",
      "La radiación solar es alta durante todo el año, llevar protección adecuada",
    ],
    idiomas: ["Español"],
    puntoDeEncuentro: "Acceso Norte por Av. Bolivia, San Salvador de Jujuy",
    preguntasFrecuentes: [
      { pregunta: "¿Qué es la Paleta del Pintor?", respuesta: "Es el nombre con el que se conoce al cerro multicolor que se observa desde el cementerio de Maimará, por la variedad de tonos que se ven en sus laderas." },
      { pregunta: "¿Se puede comprar artesanías en el lugar?", respuesta: "Sí, el pueblo tiene una feria de artesanías textiles y en cerámica sobre la ruta." },
    ],
  },
  {
    nombre: "Traslado San Salvador de Jujuy - La Quiaca",
    descripcion: "Traslado directo entre San Salvador de Jujuy y La Quiaca, en la frontera con Bolivia.",
    tipo: "TRASLADO",
    duracionMinutos: 240,
    nivelDificultad: null,
    origen: "San Salvador de Jujuy",
    destino: "La Quiaca",
    paradas: [],
    incluye: ["Transporte puerta a puerta", "Conductor habilitado"],
    noIncluye: ["Paradas turísticas", "Guía"],
    recomendaciones: ["Llevar documento de identidad vigente"],
    preguntasFrecuentes: [
      { pregunta: "¿Hace paradas en el camino?", respuesta: "No, es un traslado directo sin paradas turísticas." },
    ],
  },
  {
    nombre: "Traslado San Salvador de Jujuy - Salinas Grandes",
    descripcion: "Traslado directo entre San Salvador de Jujuy y Salinas Grandes, sin guía ni paradas turísticas.",
    tipo: "TRASLADO",
    duracionMinutos: 180,
    nivelDificultad: null,
    origen: "San Salvador de Jujuy",
    destino: "Salinas Grandes",
    paradas: [],
    incluye: ["Transporte puerta a puerta", "Conductor habilitado"],
    noIncluye: ["Guía", "Actividades en el salar"],
    recomendaciones: ["Llevar abrigo por la altura"],
    preguntasFrecuentes: [
      {
        pregunta: "¿Es lo mismo que la excursión a Salinas Grandes?",
        respuesta:
          "No, el traslado es solo transporte punto a punto, sin guía ni paradas. Para un recorrido guiado con parada en Purmamarca, la opción es la excursión.",
      },
    ],
  },
];

async function seedServicios() {
  const lugares = await prisma.lugar.findMany();
  const lugarIdPorNombre = new Map(lugares.map((lugar) => [lugar.nombre, lugar.id]));

  function idDeLugar(nombre: string): string {
    const id = lugarIdPorNombre.get(nombre);
    if (!id) {
      throw new Error(`Lugar no encontrado en el seed de servicios: ${nombre}`);
    }
    return id;
  }

  for (const servicio of SERVICIOS) {
    const data = {
      nombre: servicio.nombre,
      descripcion: servicio.descripcion,
      tipo: servicio.tipo,
      duracionMinutos: servicio.duracionMinutos,
      nivelDificultad: servicio.nivelDificultad,
      origenId: idDeLugar(servicio.origen),
      destinoId: idDeLugar(servicio.destino),
      incluye: servicio.incluye,
      noIncluye: servicio.noIncluye,
      recomendaciones: servicio.recomendaciones,
      actividades: servicio.actividades ?? [],
      precaucionesSeguridad: servicio.precaucionesSeguridad ?? [],
      idiomas: servicio.idiomas ?? [],
      puntoDeEncuentro: servicio.puntoDeEncuentro ?? null,
    };

    const existente = await prisma.servicio.findFirst({ where: { nombre: servicio.nombre } });
    const servicioId = existente
      ? existente.id
      : (await prisma.servicio.create({ data })).id;

    if (existente) {
      await prisma.servicio.update({ where: { id: existente.id }, data });
      await prisma.parada.deleteMany({ where: { servicioId } });
      await prisma.preguntaFrecuente.deleteMany({ where: { servicioId } });
    }

    if (servicio.paradas.length > 0) {
      await prisma.parada.createMany({
        data: servicio.paradas.map((nombreLugar, index) => ({
          servicioId,
          lugarId: idDeLugar(nombreLugar),
          orden: index + 1,
        })),
      });
    }

    await prisma.preguntaFrecuente.createMany({
      data: servicio.preguntasFrecuentes.map((pregunta, index) => ({
        servicioId,
        pregunta: pregunta.pregunta,
        respuesta: pregunta.respuesta,
        orden: index + 1,
      })),
    });
  }
}

// ---------------------------------------------------------------------------
// Solicitudes
// ---------------------------------------------------------------------------

const NOMBRES_PASAJERO = [
  "Ana", "María", "Lucía", "Sofía", "Valentina", "Camila", "Julieta", "Martina",
  "Florencia", "Agustina", "Juan", "Carlos", "Miguel", "Diego", "Martín",
  "Nicolás", "Federico", "Tomás", "Franco", "Gonzalo",
];

const APELLIDOS_PASAJERO = [
  "González", "Rodríguez", "Fernández", "López", "Martínez", "García", "Pérez",
  "Sánchez", "Romero", "Torres", "Flores", "Acosta", "Benítez", "Medina",
  "Herrera", "Juárez", "Aguirre", "Paz", "Ibáñez", "Quiroga",
];

const PAISES_RESIDENCIA_EXTRANJERA = ["Bolivia", "Chile", "Brasil", "Estados Unidos", "España"];

const PROVINCIAS_FRECUENTES = [
  "Jujuy", "Salta", "Buenos Aires", "Ciudad Autónoma de Buenos Aires", "Córdoba",
];

// Enero y julio son los picos: vacaciones de verano y de invierno. El resto
// del año se reparte con menor intensidad. La suma de los pesos da 40, así
// que cada peso es directamente la cantidad de solicitudes de ese mes.
const PESO_MES_TENTATIVO = [7, 3, 2, 2, 3, 4, 8, 3, 2, 2, 2, 2];

type EstadoSolicitudValor = "PENDIENTE" | "COTIZADA" | "SENIADA" | "CONFIRMADA" | "CANCELADA";
type EstadoPrevioCancelacion = "PENDIENTE" | "COTIZADA" | "SENIADA";
type ModalidadValor = "PRIVADA" | "COMPARTIDA";
type MotivoCancelacionValor =
  | "DESISTIO"
  | "PRECIO"
  | "SIN_RESPUESTA"
  | "FECHA_VENCIDA"
  | "NO_SE_PRESENTO"
  | "OTRO";

interface ObjetivoSolicitud {
  estado: EstadoSolicitudValor;
  canceladaDesde?: EstadoPrevioCancelacion;
}

const MOTIVOS_DESDE_PENDIENTE: MotivoCancelacionValor[] = ["DESISTIO", "SIN_RESPUESTA", "FECHA_VENCIDA"];
const MOTIVOS_DESDE_COTIZADA: MotivoCancelacionValor[] = ["PRECIO", "SIN_RESPUESTA", "DESISTIO", "FECHA_VENCIDA"];
const MOTIVOS_DESDE_SENIADA: MotivoCancelacionValor[] = ["NO_SE_PRESENTO", "DESISTIO"];

function elegirAlAzar<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function numeroAlAzar(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function mezclar<T>(items: T[]): T[] {
  const copia = [...items];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function sumarDias(fecha: Date, dias: number): Date {
  const copia = new Date(fecha);
  copia.setUTCDate(copia.getUTCDate() + dias);
  return copia;
}

function quitarTildes(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function elegirMesEstacional(): number {
  const total = PESO_MES_TENTATIVO.reduce((suma, peso) => suma + peso, 0);
  let posicion = Math.random() * total;
  for (let mes = 0; mes < PESO_MES_TENTATIVO.length; mes++) {
    if (posicion < PESO_MES_TENTATIVO[mes]) return mes;
    posicion -= PESO_MES_TENTATIVO[mes];
  }
  return PESO_MES_TENTATIVO.length - 1;
}

function diasEnMes(anio: number, mes: number): number {
  return new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
}

// Próxima vez que cae ese mes desde hoy (el año que viene si ya pasó este
// año): para las solicitudes todavía abiertas, cuyo viaje es a futuro.
function fechaFuturaEnMes(mes: number, hoy: Date): Date {
  let anio = hoy.getUTCFullYear();
  if (mes <= hoy.getUTCMonth()) anio += 1;
  return new Date(Date.UTC(anio, mes, numeroAlAzar(1, diasEnMes(anio, mes))));
}

// Última vez que cayó ese mes antes de hoy: para las solicitudes ya
// resueltas (confirmadas o canceladas), repartidas en el último año.
function fechaPasadaEnMes(mes: number, hoy: Date): Date {
  let anio = hoy.getUTCFullYear();
  if (mes >= hoy.getUTCMonth()) anio -= 1;
  return new Date(Date.UTC(anio, mes, numeroAlAzar(1, diasEnMes(anio, mes))));
}

const PRECIO_BASE_POR_PASAJERO = 15000;
const INFLACION_MENSUAL = 0.04;

// El monto cotizado crece con el tiempo por inflación: una cotización de
// hace un año sale más barata que una de esta semana, a igual cantidad de
// pasajeros y modalidad.
function calcularMontoCotizado(
  fechaCotizacion: Date,
  cantidadPasajeros: number,
  modalidad: ModalidadValor,
  hoy: Date,
): number {
  const mesesAtras = Math.max(
    0,
    (hoy.getTime() - fechaCotizacion.getTime()) / (1000 * 60 * 60 * 24 * 30),
  );
  const precioPorPasajero = PRECIO_BASE_POR_PASAJERO * (1 + INFLACION_MENSUAL) ** (12 - mesesAtras);
  const factorModalidad = modalidad === "PRIVADA" ? 1.35 : 1;
  return Math.round(precioPorPasajero * cantidadPasajeros * factorModalidad * 100) / 100;
}

interface PasajeroSeedData {
  nombre: string;
  apellido: string;
  dni: string;
  fechaNacimiento: Date;
  telefono?: string;
  email?: string;
  esTitular: boolean;
  viaja: boolean;
  nacionalidadPaisId: string;
  residenciaPaisId: string;
  residenciaProvinciaId: string | null;
}

function generarPasajero(
  esTitular: boolean,
  viaja: boolean,
  paisPorNombre: Map<string, { id: string }>,
  provinciasArgentina: { id: string; nombre: string }[],
): PasajeroSeedData {
  const nombre = elegirAlAzar(NOMBRES_PASAJERO);
  const apellido = elegirAlAzar(APELLIDOS_PASAJERO);
  const esArgentino = Math.random() < 0.7;
  const paisNombre = esArgentino ? "Argentina" : elegirAlAzar(PAISES_RESIDENCIA_EXTRANJERA);
  const pais = paisPorNombre.get(paisNombre);
  if (!pais) throw new Error(`País no encontrado en el seed de solicitudes: ${paisNombre}`);

  let residenciaProvinciaId: string | null = null;
  if (esArgentino) {
    const provinciaFrecuente = provinciasArgentina.filter((provincia) =>
      PROVINCIAS_FRECUENTES.includes(provincia.nombre),
    );
    const candidatas = Math.random() < 0.6 && provinciaFrecuente.length > 0
      ? provinciaFrecuente
      : provinciasArgentina;
    residenciaProvinciaId = elegirAlAzar(candidatas).id;
  }

  const fechaNacimiento = new Date(
    Date.UTC(numeroAlAzar(1955, 2015), numeroAlAzar(0, 11), numeroAlAzar(1, 28)),
  );

  return {
    nombre,
    apellido,
    dni: esArgentino
      ? String(numeroAlAzar(20000000, 45000000))
      : `${quitarTildes(paisNombre).slice(0, 2).toUpperCase()}${numeroAlAzar(100000, 999999)}`,
    fechaNacimiento,
    telefono: esTitular ? `388${numeroAlAzar(4000000, 4999999)}` : undefined,
    email: esTitular
      ? `${quitarTildes(nombre).toLowerCase()}.${quitarTildes(apellido).toLowerCase()}${numeroAlAzar(1, 999)}@example.com`
      : undefined,
    esTitular,
    viaja,
    nacionalidadPaisId: pais.id,
    residenciaPaisId: pais.id,
    residenciaProvinciaId,
  };
}

async function seedSolicitudes() {
  const hoy = new Date();
  hoy.setUTCHours(12, 0, 0, 0);

  const servicios = await prisma.servicio.findMany({ where: { activo: true } });
  const paises = await prisma.pais.findMany();
  const paisPorNombre = new Map(paises.map((pais) => [pais.nombre, pais]));
  const argentina = paisPorNombre.get("Argentina");
  if (!argentina) throw new Error("Falta el país Argentina para sembrar solicitudes");
  const provinciasArgentina = await prisma.provincia.findMany({ where: { paisId: argentina.id } });
  const usuarios = await prisma.usuario.findMany();

  // El seed es reproducible: se vuelve a correr sobre limpio cada vez, y el
  // correlativo del código vuelve a 1 para que quede SOL-0001..SOL-0040.
  await prisma.solicitud.deleteMany({});
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE solicitud_codigo_seq RESTART WITH 1`);

  // CONFIRMADA y CANCELADA son terminales: nada se cancela desde
  // CONFIRMADA, así que las 10 canceladas salen de PENDIENTE/COTIZADA/SENIADA.
  const objetivosEstado: ObjetivoSolicitud[] = [
    ...Array.from({ length: 4 }, (): ObjetivoSolicitud => ({ estado: "PENDIENTE" })),
    ...Array.from({ length: 6 }, (): ObjetivoSolicitud => ({ estado: "COTIZADA" })),
    ...Array.from({ length: 6 }, (): ObjetivoSolicitud => ({ estado: "SENIADA" })),
    ...Array.from({ length: 14 }, (): ObjetivoSolicitud => ({ estado: "CONFIRMADA" })),
    ...Array.from({ length: 4 }, (): ObjetivoSolicitud => ({ estado: "CANCELADA", canceladaDesde: "PENDIENTE" })),
    ...Array.from({ length: 4 }, (): ObjetivoSolicitud => ({ estado: "CANCELADA", canceladaDesde: "COTIZADA" })),
    ...Array.from({ length: 2 }, (): ObjetivoSolicitud => ({ estado: "CANCELADA", canceladaDesde: "SENIADA" })),
  ];

  const cantidadesPasajeros = [
    ...Array(6).fill(1), ...Array(12).fill(2), ...Array(6).fill(3), ...Array(8).fill(4),
    ...Array(3).fill(5), ...Array(3).fill(6), ...Array(1).fill(7), ...Array(1).fill(8),
  ];

  const origenes = [
    ...Array(16).fill("WEB" as const),
    ...Array(14).fill("WHATSAPP" as const),
    ...Array(6).fill("TELEFONO" as const),
    ...Array(4).fill("PRESENCIAL" as const),
  ];

  const objetivosMezclados = mezclar(objetivosEstado);
  const cantidadesMezcladas = mezclar(cantidadesPasajeros);
  const origenesMezclados = mezclar(origenes);

  for (let i = 0; i < 40; i++) {
    const objetivo = objetivosMezclados[i];
    const cantidadPasajeros = cantidadesMezcladas[i];
    const origen = origenesMezclados[i];
    const servicio = elegirAlAzar(servicios);
    const esResuelta = objetivo.estado === "CONFIRMADA" || objetivo.estado === "CANCELADA";
    const mes = elegirMesEstacional();
    const fechaTentativa = esResuelta ? fechaPasadaEnMes(mes, hoy) : fechaFuturaEnMes(mes, hoy);
    const creadaPorId = origen === "WEB" ? null : elegirAlAzar(usuarios).id;

    // Resueltas: creadas con margen suficiente antes del viaje para que
    // alcance todo el circuito (cotizar -> señar -> confirmar). Abiertas:
    // creadas hace poco, el viaje todavía no llegó.
    const createdAt = esResuelta
      ? sumarDias(fechaTentativa, -numeroAlAzar(20, 60))
      : sumarDias(hoy, -numeroAlAzar(0, 45));

    const pasajeros: PasajeroSeedData[] = [
      generarPasajero(true, true, paisPorNombre, provinciasArgentina),
    ];
    for (let p = 1; p < cantidadPasajeros; p++) {
      pasajeros.push(generarPasajero(false, true, paisPorNombre, provinciasArgentina));
    }
    // Dos solicitudes de la demo llevan además un acompañante que no viaja,
    // para dejar ese caso (viaja=false, no cuenta en cantidadPasajeros) cubierto.
    if (i === 5 || i === 20) {
      pasajeros.push(generarPasajero(false, false, paisPorNombre, provinciasArgentina));
    }

    const solicitud = await prisma.solicitud.create({
      data: {
        codigo: `SOL-${(i + 1).toString().padStart(4, "0")}`,
        servicioId: servicio.id,
        origen,
        estado: "PENDIENTE",
        fechaTentativa,
        cantidadPasajeros,
        creadaPorId,
        createdAt,
        updatedAt: createdAt,
        pasajeros: { create: pasajeros },
      },
    });

    const historial: { estado: EstadoSolicitudValor; fecha: Date; usuarioId: string | null }[] = [
      { estado: "PENDIENTE", fecha: createdAt, usuarioId: creadaPorId },
    ];

    let modalidad: ModalidadValor | null = null;
    let montoCotizado: number | null = null;
    let motivoCancelacion: MotivoCancelacionValor | null = null;

    const alcanzaCotizada =
      objetivo.estado === "COTIZADA" ||
      objetivo.estado === "SENIADA" ||
      objetivo.estado === "CONFIRMADA" ||
      (objetivo.estado === "CANCELADA" &&
        (objetivo.canceladaDesde === "COTIZADA" || objetivo.canceladaDesde === "SENIADA"));

    let fechaCotizada = createdAt;
    if (alcanzaCotizada) {
      fechaCotizada = sumarDias(createdAt, numeroAlAzar(1, 4));
      modalidad = Math.random() < 0.3 ? "PRIVADA" : "COMPARTIDA";
      montoCotizado = calcularMontoCotizado(fechaCotizada, cantidadPasajeros, modalidad, hoy);
      historial.push({ estado: "COTIZADA", fecha: fechaCotizada, usuarioId: elegirAlAzar(usuarios).id });
    }

    const alcanzaSeniada =
      objetivo.estado === "SENIADA" ||
      objetivo.estado === "CONFIRMADA" ||
      (objetivo.estado === "CANCELADA" && objetivo.canceladaDesde === "SENIADA");

    let fechaSeniada = fechaCotizada;
    if (alcanzaSeniada) {
      fechaSeniada = sumarDias(fechaCotizada, numeroAlAzar(3, 10));
      historial.push({ estado: "SENIADA", fecha: fechaSeniada, usuarioId: elegirAlAzar(usuarios).id });
    }

    if (objetivo.estado === "CONFIRMADA") {
      const fechaConfirmada = new Date(
        Math.min(
          sumarDias(fechaSeniada, numeroAlAzar(3, 20)).getTime(),
          sumarDias(fechaTentativa, -1).getTime(),
        ),
      );
      historial.push({ estado: "CONFIRMADA", fecha: fechaConfirmada, usuarioId: elegirAlAzar(usuarios).id });
    }

    if (objetivo.estado === "CANCELADA") {
      const ultimaFecha =
        objetivo.canceladaDesde === "SENIADA"
          ? fechaSeniada
          : objetivo.canceladaDesde === "COTIZADA"
            ? fechaCotizada
            : createdAt;
      const fechaCancelada = sumarDias(ultimaFecha, numeroAlAzar(2, 20));
      motivoCancelacion =
        objetivo.canceladaDesde === "SENIADA"
          ? elegirAlAzar(MOTIVOS_DESDE_SENIADA)
          : objetivo.canceladaDesde === "COTIZADA"
            ? elegirAlAzar(MOTIVOS_DESDE_COTIZADA)
            : elegirAlAzar(MOTIVOS_DESDE_PENDIENTE);
      historial.push({ estado: "CANCELADA", fecha: fechaCancelada, usuarioId: elegirAlAzar(usuarios).id });
    }

    await prisma.historialEstadoSolicitud.createMany({
      data: historial.map((fila) => ({
        solicitudId: solicitud.id,
        estado: fila.estado,
        usuarioId: fila.usuarioId,
        createdAt: fila.fecha,
      })),
    });

    await prisma.solicitud.update({
      where: { id: solicitud.id },
      data: {
        estado: objetivo.estado,
        modalidad,
        montoCotizado,
        motivoCancelacion,
        updatedAt: historial[historial.length - 1].fecha,
      },
    });
  }

  await prisma.$executeRawUnsafe(`SELECT setval('solicitud_codigo_seq', 40, true)`);
}

async function main() {
  await seedPaisesYProvincias();
  await seedUsuarios();
  await seedConductores();
  await seedVehiculos();
  await seedLugares();
  await seedServicios();
  await seedSolicitudes();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
