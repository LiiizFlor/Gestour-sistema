import { apiClient } from "./client";
import { Usuario } from "../types/usuario";

interface LoginResponse {
  token: string;
  usuario: Usuario;
}

interface MeResponse {
  usuario: Usuario;
}

export function login(email: string, password: string): Promise<LoginResponse> {
  return apiClient.post<LoginResponse>("/auth/login", { email, password });
}

export function me(): Promise<MeResponse> {
  return apiClient.get<MeResponse>("/auth/me");
}
