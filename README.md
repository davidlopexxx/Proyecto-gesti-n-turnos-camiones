# Sistema de Gestión de Turnos, Acceso y Remitos de Camiones

Sistema web para controlar el ingreso y egreso de camiones en una fábrica de golosinas: turnos, control de acceso, validación de calidad de los insumos, remitos de entrada y salida, stock y reportes.

**Equipo:** Leandro López y Ángel López (Tecnicatura Universitaria en Programación, UTN)

## Enlaces

- **Aplicación online:** https://proyecto-gesti-n-turnos-camiones.vercel.app
- **API online (Swagger):** https://turnos-camiones-api.onrender.com/docs
- **Informe (PDF):** pendiente
- **Video de presentación:** pendiente

> El servidor está en el plan gratuito de Render: si nadie lo usó hace un rato, se "duerme" y la primera vez que se abre la aplicación o se inicia sesión puede tardar cerca de un minuto. Es normal: hay que esperar y reintentar.

## Cómo probar la aplicación online

1. Abrí https://proyecto-gesti-n-turnos-camiones.vercel.app
2. Iniciá sesión con alguno de los usuarios de demostración (ver más abajo). La clave se entrega por privado a quien evalúa el proyecto.
3. Recorrido sugerido, que sigue la vida de un camión:
   - **Guardia:** en *Remitos* → *Registrar llegada de camión*. Cargá el remito, la patente, el chofer y los productos. El remito queda en estudio de Calidad.
   - **Calidad:** abrí ese remito y aprobalo o rechazalo (si lo rechaza, indica el motivo).
   - **Depósito de insumos:** asigná un depósito al remito aprobado. Si el depósito no tiene lugar, el camión queda esperando.
   - **Guardia:** autorizá el ingreso del camión.
   - **Depósito de insumos:** confirmá la descarga. El stock aumenta.
   - **Depósito de expedición:** creá un *Nuevo remito de salida* con un número de precinto.
   - **Guardia:** registrá el egreso escribiendo el precinto que lee en el camión. La Guardia **no ve** el precinto esperado (control a ciegas): si no coincide, el egreso se bloquea.
   - **Analista de insumos:** programá turnos, revisá el *Stock* y los *Reportes* (indicadores y conciliación).
4. Cada remito tiene una bitácora con quién hizo cada cambio y cuándo, y los documentos subidos por la Guardia.

Ya hay datos de prueba cargados: remitos en distintos estados, stock y turnos.

## Qué problema resuelve

Hoy la autorización de un camión depende de avisos manuales entre Calidad, Depósito y Guardia, sin una fuente común de información. El sistema guarda un estado único y auditable por remito: un camión no puede ser descargado si Calidad no lo aprobó, y en la salida el precinto físico tiene que coincidir con el del remito. Cada cambio queda registrado en una bitácora (quién, cuándo y qué).

El detalle completo del problema y del alcance está en [docs/propuesta.md](https://github.com/davidlopexxx/Proyecto-gesti-n-turnos-camiones/blob/main/docs/propuesta.md).

## Estado actual

- **Hecho:** backend completo (API REST), frontend web con las pantallas de cada rol, base de datos PostgreSQL, 16 pruebas automáticas y despliegue online de todo (frontend, backend y base de datos).
- **Fuera de alcance:** notificaciones automáticas y órdenes de compra.

## Tecnologías

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Zustand
- **Backend:** Python 3.13, FastAPI, SQLModel, PyJWT, bcrypt
- **Base de datos:** PostgreSQL (Supabase en producción, SQLite local para desarrollo)
- **Autenticación:** JWT con OAuth2 Password Flow
- **Pruebas:** pytest
- **Despliegue:** Vercel (frontend), Render (backend) y Supabase (base de datos)

## Roles y qué puede hacer cada uno

| Rol | Qué hace |
| --- | --- |
| Guardia | Registra la entrada, autoriza el ingreso, sube documentos y controla el precinto en el egreso |
| Calidad | Aprueba o rechaza los insumos |
| Depósito de insumos | Asigna lugar, marca espera y confirma la descarga |
| Depósito de expedición | Arma las salidas de producto terminado |
| Analista de insumos | Programa turnos, consulta stock y ve los reportes |

## Estructura del repositorio

- `backend/` — API REST (routers, servicios, modelos y pruebas)
- `database/` — esquema de la base de datos (`schema.sql` y `schema.md`)
- `docs/` — propuesta, arquitectura y listado de módulos
- `frontend/` — aplicación web (React + TypeScript)

## Cómo correrlo en tu computadora

Requisitos: Python 3.13, Node.js y pnpm. Los comandos son para Windows (PowerShell).

### Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Abrí el archivo `.env` y reemplazá los marcadores `TU_CLAVE_SECRETA_LARGA` y `TU_CLAVE_DE_DEMO` por valores propios. Con la configuración por defecto se usa una base SQLite local (`dev.db`) y no hace falta instalar PostgreSQL.

Cargar los datos de demostración y arrancar el servidor:

```powershell
python -m app.seed
uvicorn app.main:app --reload
```

Después abrí http://127.0.0.1:8000/docs.

### Frontend

En otra terminal:

```powershell
cd frontend
pnpm install
```

Creá el archivo `frontend/.env.development` con la dirección del servidor que quieras usar (por ejemplo, el local):

```
VITE_API_URL=http://127.0.0.1:8000
```

Y arrancá la aplicación:

```powershell
pnpm dev
```

Después abrí http://localhost:5173.

## Usuarios de demostración

El seed crea un usuario por rol. La contraseña de todos es la que se escribió en `SEED_PASSWORD` dentro del `.env` antes de correr el seed. La clave de la versión online se entrega aparte a quien evalúa el proyecto.

| Rol | Email |
| --- | --- |
| Analista de insumos | analista@fabrica.com |
| Guardia | guardia@fabrica.com |
| Calidad | calidad@fabrica.com |
| Depósito de insumos | insumos@fabrica.com |
| Depósito de expedición | expedicion@fabrica.com |

## Pruebas automáticas

Con el entorno virtual activado, desde la carpeta `backend`:

```powershell
pytest
```

Las pruebas usan una base de datos en memoria, así que no tocan los datos reales.

## Limitaciones conocidas

- El control de stock no bloquea filas de la base: dos salidas simultáneas del mismo producto podrían pasar el control a la vez.
- El esquema se crea con `database/schema.sql`; todavía no hay herramienta de migraciones.
- El camión se identifica con una sola patente: falta registrar la patente del acoplado.
- La bitácora muestra el número de usuario, no su nombre.

## Documentación

- [Propuesta original](https://github.com/davidlopexxx/Proyecto-gesti-n-turnos-camiones/blob/main/docs/propuesta.md)
- [Arquitectura](https://github.com/davidlopexxx/Proyecto-gesti-n-turnos-camiones/blob/main/docs/arquitectura.md)
- [Módulos](https://github.com/davidlopexxx/Proyecto-gesti-n-turnos-camiones/blob/main/docs/modulos.md)
- [Esquema de la base de datos](https://github.com/davidlopexxx/Proyecto-gesti-n-turnos-camiones/blob/main/database/schema.md)