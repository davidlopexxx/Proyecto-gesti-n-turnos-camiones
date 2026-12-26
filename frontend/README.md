# Frontend

Pantallas web del Sistema de Gestión de Turnos, Acceso y Remitos de Camiones. Consumen la API del backend (ver el README de la raíz del repositorio).

**Estado:** en construcción. Hoy están hechos el login y la protección de pantallas por sesión; faltan las pantallas de cada rol.

## Tecnologías

- React + TypeScript, con Vite como herramienta de desarrollo
- Tailwind CSS para los estilos
- React Router para las pantallas y rutas protegidas
- TanStack Query para pedir datos a la API
- Zustand para recordar quién inició sesión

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