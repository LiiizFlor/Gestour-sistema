import { describe, expect, it } from "vitest";
import {
  crearSolicitudReservaSchema,
  erroresPorCampo,
  esTeclaBloqueadaEnCantidad,
  rangoFechaTentativa,
  SolicitudReservaEntrada,
  validarCantidadPasajeros,
  validarDocumento,
  validarEmail,
  validarFechaNacimiento,
  validarFechaTentativa,
  validarModalidad,
  validarNombre,
  validarTelefono,
} from "../src";

const HOY = "2026-11-10";
const ARGENTINA = "00000000-0000-4000-8000-000000000001";
const CHILE = "00000000-0000-4000-8000-000000000002";
const OTRO = "00000000-0000-4000-8000-000000000003";
const SERVICIO = "00000000-0000-4000-8000-0000000000aa";
const PROVINCIA = "00000000-0000-4000-8000-0000000000bb";

const schema = crearSolicitudReservaSchema({ argentinaId: ARGENTINA, hoy: HOY });

function mensaje(error: ReturnType<typeof validarNombre>) {
  return error?.mensaje ?? null;
}

function titularValido() {
  return {
    nombre: "María José",
    apellido: "D'Angelo",
    dni: "30.123.456",
    fechaNacimiento: "1990-05-20",
    telefono: "388 412-3456",
    email: "Maria@Gmail.com",
    esTitular: true,
    viaja: true,
    nacionalidadPaisId: ARGENTINA,
    residenciaPaisId: ARGENTINA,
    residenciaProvinciaId: PROVINCIA,
  };
}

function acompananteValido(dni = "AB12345") {
  return {
    nombre: "Müller",
    apellido: "Ana-Laura",
    dni,
    fechaNacimiento: "2015-01-01",
    esTitular: false,
    viaja: true,
    nacionalidadPaisId: CHILE,
    residenciaPaisId: OTRO,
    residenciaProvinciaId: null,
  };
}

function solicitudValida(): SolicitudReservaEntrada {
  return {
    servicioId: SERVICIO,
    fechaTentativa: "2026-12-01",
    cantidadPasajeros: 2,
    modalidad: "PRIVADA",
    pasajeros: [titularValido(), acompananteValido()],
  };
}

describe("nombre y apellido", () => {
  it.each(["María José", "Ñuflo", "Müller", "D'Angelo", "Ana-Laura", "  Juan   Pablo  "])(
    "acepta %s",
    (valor) => {
      expect(validarNombre(valor, "nombre")).toBeNull();
    },
  );

  it.each([
    ["", "Ingresá tu nombre"],
    ["   ", "Ingresá tu nombre"],
    ["Juan2", "El nombre no puede contener números"],
    [".", "El nombre solo puede contener letras"],
    ["Juan.", "El nombre solo puede contener letras"],
    ["Juan@", "El nombre solo puede contener letras"],
    ["Juan 😀", "El nombre solo puede contener letras"],
    ["J", "El nombre debe tener al menos 2 letras"],
    ["Ana--María", "Revisá el formato del nombre"],
    ["-Ana", "Revisá el formato del nombre"],
  ])("rechaza %j", (valor, esperado) => {
    expect(mensaje(validarNombre(valor, "nombre"))).toBe(esperado);
  });

  it("usa los mensajes del apellido", () => {
    expect(mensaje(validarNombre("", "apellido"))).toBe("Ingresá tu apellido");
    expect(mensaje(validarNombre("Pérez3", "apellido"))).toBe(
      "El apellido no puede contener números",
    );
  });

  it("marca como inmediatos solo los errores de carácter inválido", () => {
    expect(validarNombre("Juan2", "nombre")?.inmediato).toBe(true);
    expect(validarNombre("Juan@", "nombre")?.inmediato).toBe(true);
    expect(validarNombre("J", "nombre")?.inmediato).toBe(false);
    expect(validarNombre("", "nombre")?.inmediato).toBe(false);
  });

  it("rechaza más de 50 caracteres", () => {
    expect(validarNombre("a".repeat(51), "nombre")).not.toBeNull();
  });
});

describe("documento", () => {
  it.each(["30123456", "30.123.456", "1234567"])("acepta el DNI argentino %s", (valor) => {
    expect(validarDocumento(valor, true)).toBeNull();
  });

  it.each([
    ["", "Ingresá tu documento"],
    ["30A23456", "El DNI solo puede contener números"],
    ["123456", "El DNI debe tener 7 u 8 números"],
    ["123456789", "El DNI debe tener 7 u 8 números"],
    ["00000000", "Ingresá un DNI válido"],
  ])("rechaza el DNI argentino %j", (valor, esperado) => {
    expect(mensaje(validarDocumento(valor, true))).toBe(esperado);
  });

  it.each(["AB12345", "p1234567", "12345"])("acepta el documento extranjero %s", (valor) => {
    expect(validarDocumento(valor, false)).toBeNull();
  });

  it.each(["AB 12345", "AB-12345", "AB.12345"])("rechaza el documento extranjero %j", (valor) => {
    expect(mensaje(validarDocumento(valor, false))).toBe(
      "El documento solo puede contener letras y números",
    );
  });

  it("vuelve a validar con la regla nueva si cambia la nacionalidad", () => {
    expect(validarDocumento("AB12345", false)).toBeNull();
    expect(mensaje(validarDocumento("AB12345", true))).toBe("El DNI solo puede contener números");
    expect(validarDocumento("30.123.456", true)).toBeNull();
    expect(validarDocumento("30.123.456", false)).not.toBeNull();
  });
});

describe("fecha de nacimiento", () => {
  const titular = { esTitular: true, hoy: HOY };
  const acompanante = { esTitular: false, hoy: HOY };

  it("acepta un titular de 18 años recién cumplidos", () => {
    expect(validarFechaNacimiento("2008-11-10", titular)).toBeNull();
  });

  it("acepta un acompañante menor de edad", () => {
    expect(validarFechaNacimiento("2020-03-15", acompanante)).toBeNull();
  });

  it.each([
    ["", "Ingresá tu fecha de nacimiento"],
    ["2027-01-01", "La fecha de nacimiento no puede ser futura"],
    ["1909-12-31", "Ingresá una fecha de nacimiento válida"],
    ["2008-11-11", "El titular debe ser mayor de 18 años"],
  ])("rechaza %j para el titular", (valor, esperado) => {
    expect(mensaje(validarFechaNacimiento(valor, titular))).toBe(esperado);
  });

  it("avisa cuando la fecha quedó a medio escribir", () => {
    expect(mensaje(validarFechaNacimiento("", { ...titular, incompleta: true }))).toBe(
      "Completá la fecha de nacimiento",
    );
  });
});

describe("fecha tentativa", () => {
  it("acepta desde mañana hasta 12 meses adelante", () => {
    expect(validarFechaTentativa("2026-11-11", { hoy: HOY })).toBeNull();
    expect(validarFechaTentativa("2027-11-10", { hoy: HOY })).toBeNull();
    expect(rangoFechaTentativa(HOY)).toEqual({ min: "2026-11-11", max: "2027-11-10" });
  });

  it.each([
    ["", "Elegí una fecha para el viaje"],
    [HOY, "Elegí una fecha a partir de mañana"],
    ["2026-11-09", "La fecha no puede ser pasada"],
    ["2027-11-11", "Solo se puede reservar hasta 12 meses adelante"],
  ])("rechaza %j", (valor, esperado) => {
    expect(mensaje(validarFechaTentativa(valor, { hoy: HOY }))).toBe(esperado);
  });
});

describe("cantidad de pasajeros", () => {
  it.each(["1", "20", 5])("acepta %j", (valor) => {
    expect(validarCantidadPasajeros(valor)).toBeNull();
  });

  it.each([
    ["", "Ingresá la cantidad de pasajeros"],
    ["0", "Tiene que viajar al menos 1 pasajero"],
    ["-3", "Tiene que viajar al menos 1 pasajero"],
    ["2.5", "Ingresá un número entero"],
    ["21", "El máximo es de 20 pasajeros"],
  ])("rechaza %j", (valor, esperado) => {
    expect(mensaje(validarCantidadPasajeros(valor))).toBe(esperado);
  });

  it("bloquea e, E, +, -, punto, coma y letras", () => {
    for (const tecla of ["e", "E", "+", "-", ".", ",", "a", "Z"]) {
      expect(esTeclaBloqueadaEnCantidad(tecla)).toBe(true);
    }
    for (const tecla of ["0", "7", "Backspace", "ArrowLeft", "Tab"]) {
      expect(esTeclaBloqueadaEnCantidad(tecla)).toBe(false);
    }
  });
});

describe("modalidad", () => {
  it("acepta Privada y Compartida", () => {
    expect(validarModalidad("PRIVADA")).toBeNull();
    expect(validarModalidad("COMPARTIDA")).toBeNull();
  });

  it("rechaza el placeholder", () => {
    expect(mensaje(validarModalidad(""))).toBe("Elegí la modalidad del viaje");
  });
});

describe("teléfono", () => {
  it.each(["388 412-3456", "+54 9 388 4123456", "+56 9 1234 5678"])("acepta %s", (valor) => {
    expect(validarTelefono(valor)).toBeNull();
  });

  it.each([
    ["", "Ingresá un teléfono para que la agencia te contacte por WhatsApp"],
    ["388a", "El teléfono solo puede contener números"],
    ["388abc3456", "El teléfono solo puede contener números"],
    ["388#412", "El teléfono solo puede contener números"],
    ["388+4123456", "Ingresá un teléfono válido"],
    ["12345", "El teléfono es demasiado corto"],
  ])("rechaza %j", (valor, esperado) => {
    expect(mensaje(validarTelefono(valor))).toBe(esperado);
  });

  it("muestra al instante los errores de carácter inválido", () => {
    expect(validarTelefono("388a")?.inmediato).toBe(true);
    expect(validarTelefono("12345")?.inmediato).toBe(false);
  });
});

describe("email", () => {
  it.each(["juan@gmail.com", "Juan.Perez@Empresa.com.ar"])("acepta %s", (valor) => {
    expect(validarEmail(valor)).toBeNull();
  });

  it.each([
    ["", "Ingresá tu email"],
    ["juangmail.com", "El email debe incluir @"],
    ["juan @gmail.com", "El email no puede tener espacios"],
    ["juan@", "Ingresá un email válido"],
    ["@gmail.com", "Ingresá un email válido"],
    ["juan@gmail", "Ingresá un email válido"],
    ["juan@@gmail.com", "Ingresá un email válido"],
    [`${"a".repeat(250)}@gmail.com`, "Ingresá un email válido"],
  ])("rechaza %j", (valor, esperado) => {
    expect(mensaje(validarEmail(valor))).toBe(esperado);
  });
});

describe("esquema completo de la solicitud", () => {
  it("acepta una solicitud válida y normaliza los datos", () => {
    const resultado = schema.safeParse({
      ...solicitudValida(),
      pasajeros: [{ ...titularValido(), nombre: "  María   José " }, acompananteValido("ab12345")],
    });

    expect(resultado.success).toBe(true);
    if (!resultado.success) return;
    const [titular, acompanante] = resultado.data.pasajeros;
    expect(titular.nombre).toBe("María José");
    expect(titular.dni).toBe("30123456");
    expect(titular.telefono).toBe("+543884123456");
    expect(titular.email).toBe("maria@gmail.com");
    expect(acompanante.dni).toBe("AB12345");
    expect(acompanante.telefono).toBeNull();
    expect(resultado.data.cantidadPasajeros).toBe(2);
  });

  it("devuelve un error por campo con la ruta del pasajero", () => {
    const datos = solicitudValida();
    datos.modalidad = "";
    datos.pasajeros[0] = { ...titularValido(), telefono: "388a", email: "juan@" };
    datos.pasajeros[1] = { ...acompananteValido(), nombre: "Juan2" };

    const resultado = schema.safeParse(datos);
    expect(resultado.success).toBe(false);
    if (resultado.success) return;
    expect(erroresPorCampo(resultado.error)).toEqual({
      modalidad: "Elegí la modalidad del viaje",
      "pasajeros.0.telefono": "El teléfono solo puede contener números",
      "pasajeros.0.email": "Ingresá un email válido",
      "pasajeros.1.nombre": "El nombre no puede contener números",
    });
  });

  it("exige al menos un acompañante si el titular no viaja", () => {
    const datos = solicitudValida();
    datos.cantidadPasajeros = 1;
    datos.pasajeros = [{ ...titularValido(), viaja: false }];

    const resultado = schema.safeParse(datos);
    expect(resultado.success).toBe(false);
    if (resultado.success) return;
    expect(erroresPorCampo(resultado.error)["pasajeros.0.viaja"]).toBe(
      "Si el titular no viaja, agregá al menos un acompañante",
    );
  });

  it("detecta la diferencia entre la cantidad declarada y los pasajeros cargados", () => {
    const datos = solicitudValida();
    datos.cantidadPasajeros = 3;
    const resultado = schema.safeParse(datos);
    expect(resultado.success).toBe(false);
    if (resultado.success) return;
    expect(erroresPorCampo(resultado.error).cantidadPasajeros).toContain("declaraste 3");
  });

  it("marca el documento repetido entre pasajeros", () => {
    const datos = solicitudValida();
    datos.pasajeros = [
      titularValido(),
      { ...acompananteValido(), nacionalidadPaisId: ARGENTINA, dni: "30123456" },
    ];

    const resultado = schema.safeParse(datos);
    expect(resultado.success).toBe(false);
    if (resultado.success) return;
    expect(erroresPorCampo(resultado.error)["pasajeros.1.dni"]).toBe(
      "Este documento ya está cargado en otro pasajero",
    );
  });

  it("no compara el documento del titular si no viaja", () => {
    const datos = solicitudValida();
    datos.cantidadPasajeros = 1;
    datos.pasajeros = [
      { ...titularValido(), viaja: false },
      { ...acompananteValido(), nacionalidadPaisId: ARGENTINA, dni: "30123456" },
    ];
    expect(schema.safeParse(datos).success).toBe(true);
  });

  it("aplica la regla de documento extranjero para la nacionalidad Otro", () => {
    const datos = solicitudValida();
    datos.pasajeros[1] = { ...acompananteValido(), nacionalidadPaisId: OTRO, dni: "AB 123" };
    const resultado = schema.safeParse(datos);
    expect(resultado.success).toBe(false);
    if (resultado.success) return;
    expect(erroresPorCampo(resultado.error)["pasajeros.1.dni"]).toBe(
      "El documento solo puede contener letras y números",
    );
  });

  it("rechaza más de 20 pasajeros", () => {
    const datos = solicitudValida();
    datos.cantidadPasajeros = 21;
    datos.pasajeros = [
      titularValido(),
      ...Array.from({ length: 20 }, (_, i) => acompananteValido(`AB${10000 + i}`)),
    ];
    const resultado = schema.safeParse(datos);
    expect(resultado.success).toBe(false);
    if (resultado.success) return;
    const errores = erroresPorCampo(resultado.error);
    expect(errores.cantidadPasajeros).toBe("El máximo es de 20 pasajeros");
    expect(errores.pasajeros).toBe("Podés cargar hasta 19 acompañantes");
  });
});
