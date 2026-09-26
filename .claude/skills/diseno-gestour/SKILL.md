---
name: diseno-gestour
description: Sistema de diseño de Gestour (paleta, tipografía, sidebar, tarjetas, píldoras, botones, modales, estados de carga/error/vacío, estados interactivos y reglas de responsive), extraído de PanelLayout.tsx, la pantalla de conductores y LoginPage.tsx. Aplica a CUALQUIER tarea de frontend de este proyecto — pantallas nuevas, componentes, ajustes visuales — para reusar las clases de Tailwind ya existentes en vez de inventar nuevas. Consultar antes de escribir className en frontend/src.
---

# Sistema de diseño de Gestour

Este documento describe patrones **que ya existen en el código**, tomados de:
- `frontend/src/layouts/PanelLayout.tsx`
- `frontend/src/pages/admin/conductor/` (`ConductoresPage.tsx`, `ConductorFormModal.tsx`, `EstadoBadge.tsx`, `VencimientoBadge.tsx`)
- `frontend/src/components/` (`Modal.tsx`, `ConfirmDialog.tsx`, `Pagination.tsx`)
- `frontend/src/pages/publico/LoginPage.tsx`

Es la referencia de estilo para toda pantalla nueva del panel (vehículos, lugares, servicios, solicitudes, viajes, reportes). Ante la duda, copiar las clases exactas de acá en vez de improvisar una variante.

## Dos sistemas de acento — no mezclar

El proyecto usa **naranja** como acento del panel administrativo, pero el **login público mantiene gray-900/black** a propósito (fue una decisión explícita al construirlo, previa a introducir el naranja). No "corregir" el login a naranja salvo que se pida.

- **Panel administrativo** (sidebar, botones primarios, ítems activos, paginación): `orange-500` / `orange-600` / `orange-50` / `orange-700`.
- **Login público** (`LoginPage.tsx`): botón primario y foco en `gray-900` / `gray-800`.

## Paleta

**Naranja (solo panel administrativo):**
- Botón primario: `bg-orange-500`, hover `hover:bg-orange-600`, foco `focus-visible:ring-orange-500`
- Estado activo suave (ítem de sidebar activo, filtros): `bg-orange-50 text-orange-700`
- Ícono en estado activo / logo: `text-orange-600`
- Página actual en paginación: `bg-orange-500 text-white`

**Grises:**
- Fondo de página (detrás de las tarjetas): `bg-gray-100`
- Fondo de tarjetas/superficies: `bg-white`
- Fondo de cabecera de tabla: `bg-gray-50`
- Bordes de tarjeta / separador de thead: `border-gray-200`
- Bordes de input y botón secundario: `border-gray-300`
- Bordes muy sutiles (footer de tarjeta, header de tarjeta, línea bajo header mobile del sidebar): `border-gray-100`
- Texto principal / valores: `text-gray-900`
- Texto de labels y botón secundario: `text-gray-700`
- Texto de nav inactivo / texto secundario de cuerpo: `text-gray-600`
- Texto de descripciones y datos secundarios: `text-gray-500`
- Texto de íconos neutros, `dt` de listas, fila de conductor inactivo: `text-gray-400`

**Semánticos (píldoras y estados):**
- Activo: `bg-emerald-50 text-emerald-700`
- Inactivo: `bg-gray-100 text-gray-500`
- Licencia vencida: `bg-red-50 text-red-700`
- Licencia por vencer: `bg-amber-50 text-amber-700`
- Destructivo (botón "dar de baja" en `ConfirmDialog`): `bg-red-600 hover:bg-red-700`
- Texto de error: `text-red-600`

## Tipografía

| Elemento | Clases |
|---|---|
| Título de página (h1, admin) | `text-xl font-semibold text-gray-900 sm:text-2xl` |
| Descripción bajo el título | `mt-1 text-sm text-gray-500` |
| Título de tarjeta (h2, ej. "Todos los conductores") | `text-sm font-semibold text-gray-900` |
| Encabezado de columna de tabla | `text-xs font-medium uppercase tracking-wide text-gray-500` |
| Etiqueta de grupo del sidebar ("PRINCIPAL") | `text-xs font-semibold uppercase tracking-wider text-gray-400` |
| Celda de tabla | heredado `text-sm`; `text-gray-900` normal, `text-gray-400` si el registro está inactivo |
| Label de formulario | `text-sm font-medium text-gray-700` |
| Error de campo | `text-xs text-red-600` |
| Texto de píldora | `text-xs font-medium` |
| Nombre de usuario (sidebar) | `text-sm font-medium text-gray-900`; rol: `text-xs text-gray-500` |
| Título de modal | `text-lg font-semibold text-gray-900` |
| Marca "Gestour" (sidebar) | `text-lg font-semibold text-gray-900` |
| Marca "Gestour" (login, wordmark chico) | `text-2xl font-semibold tracking-tight` |
| Marca "Gestour" (login, hero sobre la foto) | `text-4xl font-bold tracking-tight text-white xl:text-5xl` |
| Título "Bienvenido" (login) | `text-2xl font-bold text-gray-900 sm:text-3xl` |

## Sidebar (`PanelLayout.tsx`)

- Ancho fijo **256px** (`w-64`), altura completa y pegado al hacer scroll: `hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-shrink-0 lg:flex-col lg:border-r lg:border-gray-200 lg:bg-white`
- Logo arriba: `flex items-center gap-2 px-6 py-5` — ícono `Compass` tamaño 24, `text-orange-600`; wordmark `text-lg font-semibold text-gray-900`
- Contenedor de nav: `flex-1 space-y-6 overflow-y-auto px-3 py-2`; ítems de un mismo grupo: `space-y-1`
- Ítem de nav: `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors`
  - **Activo:** `bg-orange-50 text-orange-700`, ícono `text-orange-600`
  - **Inactivo:** `text-gray-600 hover:bg-gray-100 hover:text-gray-900`, ícono `text-gray-400`
- Bloque de usuario, separado abajo: `border-t border-gray-200 p-4`
  - Nombre: `truncate text-sm font-medium text-gray-900`; rol: `text-xs text-gray-500`
  - Botón de cerrar sesión: `mt-3 flex h-10 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-gray-600 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-orange-500`

## Área de contenido

- Wrapper de contenido: `<main className="flex-1 p-6 sm:p-8">` — padding de 24px a 32px, **sin** `max-width` ni `mx-auto`
- Fondo de página: `bg-gray-100` (en el contenedor raíz del layout, no en `<main>`)
- Encabezado de página estándar: `flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between` — bloque izquierdo con título + descripción, bloque derecho con el botón primario

## Barra de filtros

- Contenedor: `mt-6 flex flex-col gap-3 sm:flex-row sm:items-center` (se apila en mobile)
- Buscador: wrapper `relative flex-1`; ícono `Search` `pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400` tamaño 18; input `h-11 w-full rounded-lg border border-gray-300 pl-10 pr-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900`
- Select: `h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900`
- **Nota:** los inputs de filtro usan foco **gris** (`ring-gray-900`), no naranja — el naranja se reserva para botones primarios y estados activos, no para todo elemento interactivo.

## Tarjeta de tabla

- Contenedor: `mt-6 rounded-xl border border-gray-200 bg-white`
- Cabecera de la tarjeta: `border-b border-gray-100 px-5 py-4`, título con la tipografía de "Título de tarjeta" de arriba
- `thead`: `border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500`; cada `th`: `px-5 py-3 font-medium`
- Encabezado ordenable (ej. "Vencimiento"): un `<button>` dentro del `th` con `flex items-center gap-1 ... hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-orange-500`, ícono `ArrowUp`/`ArrowDown` (activo) o `ArrowUpDown text-gray-300` (inactivo) tamaño 14, y `aria-sort` en el `th`
- `tbody`: `divide-y divide-gray-200`
- Fila: `transition-colors hover:bg-gray-100`; `text-gray-900` normal, `text-gray-400` si el registro está inactivo (hover en **gris**, no naranja — decisión explícita)
- `td`: `px-5 py-3`
- Pie con paginación: `border-t border-gray-100 px-5 py-4`, `<Pagination>` centrado adentro

## Píldoras

Forma base común: `inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium`

- Activo: + `bg-emerald-50 text-emerald-700`
- Inactivo: + `bg-gray-100 text-gray-500`
- Licencia vencida: + `bg-red-50 text-red-700`
- Licencia por vencer (dentro de 30 días): + `bg-amber-50 text-amber-700`
- Licencia vigente: **sin píldora**, texto plano `text-sm text-gray-600`

## Botones

- **Primario (panel):** `flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50`
- **Secundario / outline:** `h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-50`
- **Destructivo** (confirmar baja en `ConfirmDialog`): mismo tamaño que el primario, `bg-red-600 hover:bg-red-700 focus-visible:ring-red-600`
- **Acción con ícono, sin texto** (fila de tabla — editar, dar de baja, reactivar): `rounded p-2 text-gray-500 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900` (la variante "dar de baja" usa `hover:bg-red-50 hover:text-red-600`); siempre con `aria-label`, ícono tamaño 16
- **Acción con ícono + texto** (tarjetas mobile): `flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900`
- **Excepción — botón primario del login:** `bg-gray-900 hover:bg-gray-800 focus-visible:ring-gray-900` (ver "Dos sistemas de acento")

## Modal (`Modal.tsx`, `ConfirmDialog.tsx`, `ConductorFormModal.tsx`)

- Overlay: `fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4`, cierra al hacer click afuera y con `Escape`
- Panel: `max-h-[90vh] w-full {maxWidthClassName} overflow-y-auto rounded-lg bg-white p-6 shadow-xl` (`maxWidthClassName` por defecto `max-w-md`; `ConfirmDialog` usa `max-w-sm`, el formulario de conductor usa `max-w-lg`)
- Header del modal: `mb-4 flex items-center justify-between`; botón de cerrar (ícono `X`): `rounded p-1 text-gray-400 hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-gray-900`
- Formulario: pares de campos en `grid grid-cols-1 gap-4 sm:grid-cols-2`; cada campo (`Field`) en `space-y-1.5` con label + input + error
- Input de formulario: `h-11 w-full rounded-lg border px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:ring-2`, borde `border-gray-300` con foco `focus-visible:ring-gray-900` normalmente, o `border-red-400` con foco `focus-visible:ring-red-500` cuando el campo tiene error
- Footer del formulario: `flex justify-end gap-3 pt-2` — Cancelar (secundario) + acción (primario naranja)

## Estados de carga, error y lista vacía

Los tres viven dentro del cuerpo de la tarjeta de tabla, reemplazando la tabla/tarjetas:

- **Cargando:** `flex flex-col items-center gap-2 py-16 text-gray-500` — `Loader2` `animate-spin` tamaño 24 + texto `text-sm`
- **Error:** `flex flex-col items-center gap-3 py-16 text-center` — `AlertCircle text-red-500` tamaño 28, mensaje `text-sm text-gray-600`, botón "Reintentar" con el estilo secundario (`h-10` en vez de `h-11`)
- **Vacío:** `flex flex-col items-center gap-2 py-16 text-center text-gray-500` — ícono (ej. `Users`) tamaño 28, mensaje `text-sm` que cambia según haya filtros activos o no

## Estados interactivos

- **Hover de fila de tabla:** `hover:bg-gray-100` (gris — se probó `orange-50` y se descartó explícitamente a favor de gris)
- **Hover de botón primario:** `bg-orange-500` → `hover:bg-orange-600`
- **Hover de botón secundario:** transparente → `hover:bg-gray-50`
- **Hover de ítem de sidebar inactivo:** `hover:bg-gray-100 hover:text-gray-900`
- **Foco visible:** siempre `focus-visible:*` (nunca `focus:*` a secas). Color según el elemento:
  - `focus-visible:ring-orange-500` — botones primarios, ítems del sidebar, botón de menú mobile, paginación, encabezado ordenable
  - `focus-visible:ring-gray-900` — inputs, selects, botones secundarios, cerrar modal
  - `focus-visible:ring-red-500` / `focus-visible:ring-red-600` — campo con error / botón destructivo
- **Deshabilitado:** `disabled:cursor-not-allowed disabled:opacity-50` en botones; en paginación `disabled:opacity-40 disabled:hover:bg-transparent`
- Casi todo lleva `transition-colors` para que estos cambios no sean abruptos

## Responsive

- **Sidebar → drawer:** el `<aside>` fijo se oculta con `hidden lg:flex` por debajo de `lg`. En su lugar aparece una barra superior compacta (`flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden`) con un botón `Menu` que abre un panel deslizante: overlay `fixed inset-0 z-50 lg:hidden` con backdrop `fixed inset-0 bg-black/50` + panel `fixed inset-y-0 left-0 flex w-64 flex-col bg-white shadow-xl`. El drawer comparte el mismo contenido que el sidebar de escritorio y se cierra solo al navegar (efecto sobre `location.pathname`) o con su botón `X`.
- **Tabla → tarjetas:** la tabla usa `hidden overflow-x-auto md:block`; las tarjetas mobile usan `flex flex-col gap-3 p-4 md:hidden`, cada una `rounded-lg border border-gray-200 p-4` (`bg-gray-50` si el registro está inactivo, `bg-white` si está activo)
- **Barra de filtros:** `flex-col gap-3 sm:flex-row sm:items-center` — buscador y selects se apilan en mobile
- **Encabezado de página:** `flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`
- **Login:** `grid lg:grid-cols-2`; la columna con la foto es `hidden lg:block`
