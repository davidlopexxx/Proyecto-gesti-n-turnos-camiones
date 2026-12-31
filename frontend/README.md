# Frontend

Aplicación web del Sistema de Gestión de Turnos, Acceso y Remitos de Camiones. Consume la API del backend (ver el README de la raíz del repositorio).

**Estado:** terminado. Está publicado online en https://proyecto-gesti-n-turnos-camiones.vercel.app

## Pantallas

- **Login:** inicio de sesión con email y contraseña.
- **Inicio:** tarjetas con las tareas pendientes de cada rol (por ejemplo, la Guardia ve los camiones listos para autorizar el ingreso).
- **Remitos:** lista con filtro por estado y detalle de cada remito, con los paneles de acción de Calidad, Depósito y Guardia, los documentos y la bitácora.
- **Nueva entrada** (Guardia) y **nueva salida** (Depósito de expedición).
- **Stock:** existencias por producto, ajustes manuales, movimientos y disponibilidad de lugar de cada depósito.
- **Turnos:** programación y cancelación.
- **Reportes** (solo Analista de insumos): indicadores, rechazos y conciliación entre lo recibido y lo despachado.

El menú y los botones se adaptan al rol, pero eso es solo comodidad: los permisos reales los controla el backend, que responde con error si alguien intenta una acción que no le corresponde.

## Tecnologías

- React + TypeScript, con Vite como herramienta de desarrollo
- Tailwind CSS para los estilos
- React Router para las pantallas y rutas protegidas
- TanStack Query para pedir datos a la API y mantenerlos actualizados
- Zustand para recordar quién inició sesión (la sesión se guarda en `sessionStorage`)

## Estructura de `src/`

- `api/` — una función por cada pedido al backend
- `components/` — piezas reutilizables (menú, paneles, formularios, tablas)
- `hooks/` — lógica compartida (acciones sobre remitos, líneas de formularios)
- `pages/` — una pantalla por archivo
- `store/` — estado de la sesión

## Cómo correrlo

Requisitos: Node y pnpm. Desde esta carpeta (`frontend`):

```powershell
pnpm install
pnpm dev
```

Después abrí http://localhost:5173.

La dirección de la API se configura en `.env.development` (variable `VITE_API_URL`). Por defecto apunta a la API online. Para usar un backend local, creá un archivo `.env.development.local` con `VITE_API_URL=http://127.0.0.1:8000`.

## Controles de calidad

```powershell
pnpm lint
pnpm build
```

## Publicación

Se publica en Vercel desde la carpeta `frontend`. Necesita la variable de entorno `VITE_API_URL` con la dirección de la API, y el archivo `vercel.json` hace que todas las direcciones carguen la misma página (la aplicación dibuja las pantallas en el navegador). El servidor del backend tiene que listar la dirección de Vercel en su variable `CORS_ORIGINS`.