import { useAuth } from "../../hooks/useAuth";

export function PanelPage() {
  const { usuario } = useAuth();

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
        Hola, {usuario?.nombre}
      </h1>
      <p className="mt-2 text-sm text-gray-500">
        Elegí una sección del menú para empezar a trabajar.
      </p>
    </div>
  );
}
