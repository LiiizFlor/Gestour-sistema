import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { Usuario } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { env } from "../../config/env";
import { UnauthorizedError } from "../../lib/errors";

export type UsuarioSafe = Omit<Usuario, "passwordHash">;

// Hash sin usuario real: se compara contra él cuando el email no existe,
// para que el tiempo de respuesta no delate si el email está registrado.
const DUMMY_HASH = bcrypt.hashSync("credenciales-invalidas", 10);

const CREDENCIALES_INVALIDAS = "Credenciales inválidas";

export function toSafeUsuario(usuario: Usuario): UsuarioSafe {
  const { passwordHash: _passwordHash, ...usuarioSafe } = usuario;
  return usuarioSafe;
}

export async function login(
  email: string,
  password: string,
): Promise<{ token: string; usuario: UsuarioSafe }> {
  const usuario = await prisma.usuario.findUnique({ where: { email } });

  const passwordValida = await bcrypt.compare(
    password,
    usuario?.passwordHash ?? DUMMY_HASH,
  );

  if (!usuario || !usuario.activo || !passwordValida) {
    throw new UnauthorizedError(CREDENCIALES_INVALIDAS);
  }

  const token = jwt.sign({ sub: usuario.id, rol: usuario.rol }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  } as SignOptions);

  return { token, usuario: toSafeUsuario(usuario) };
}

export async function getUsuarioById(id: string): Promise<UsuarioSafe> {
  const usuario = await prisma.usuario.findUnique({ where: { id } });

  if (!usuario || !usuario.activo) {
    throw new UnauthorizedError("No autenticado");
  }

  return toSafeUsuario(usuario);
}
