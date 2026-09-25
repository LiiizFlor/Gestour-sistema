export type RolUsuario = "PROPIETARIO" | "ADMINISTRATIVO";

export interface Usuario {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}
