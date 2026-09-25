import { createContext, ReactNode, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { clearToken, getToken, setToken } from "../api/client";
import { Usuario } from "../types/usuario";

interface AuthContextValue {
  usuario: Usuario | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setTokenState] = useState<string | null>(() => getToken());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const tokenPersistido = getToken();

    if (!tokenPersistido) {
      setIsLoading(false);
      return;
    }

    authApi
      .me()
      .then(({ usuario }) => {
        setUsuario(usuario);
        setTokenState(tokenPersistido);
      })
      .catch(() => {
        clearToken();
        setUsuario(null);
        setTokenState(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  async function login(email: string, password: string): Promise<void> {
    const { token, usuario } = await authApi.login(email, password);
    setToken(token);
    setTokenState(token);
    setUsuario(usuario);
  }

  function logout(): void {
    clearToken();
    setTokenState(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
