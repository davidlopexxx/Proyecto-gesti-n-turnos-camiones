# Sistema de Gestión de Turnos, Acceso y Remitos de Camiones

Sistema web para controlar el ingreso y egreso de camiones en una fábrica de golosinas: turnos, control de acceso, validación de calidad de los insumos, remitos de entrada y salida, stock y reportes.

**Equipo:** Leandro López y Ángel López (Tecnicatura Universitaria en Programación, UTN)

## Enlaces

- **API online (Swagger):** https://turnos-camiones-api.onrender.com/docs
- **Informe (PDF):** pendiente
- **Video de presentación:** pendiente

> La API está en el plan gratuito de Render: si nadie la usó hace un rato, se "duerme" y la primera visita tarda cerca de un minuto en responder.

## Qué problema resuelve

Hoy la autorización de un camión depende de avisos manuales entre Calidad, Depósito y Guardia, sin una fuente común de información. El sistema guarda un **estado único y auditable por remito**: un camión no puede ser descargado si Calidad no lo aprobó, y en la salida el precinto físico tiene que coincidir con el del remito. Cada cambio queda registrado en una bitácora (quién, cuándo y qué).

El detalle completo del problema y del alcance está en [docs/propuesta.md](docs/propuesta.md).

## Estado actual

- **Hecho:** backend completo (API REST), base de datos PostgreSQL, 14 pruebas automáticas y despliegue online del backend y de la base de datos.
- **Pendiente:** frontend (la API se usa hoy desde Swagger, en `/docs`).
- **Fuera de alcance:** notificaciones automáticas y órdenes de compra.

## Tecnologías

- **Backend:** Python 3.13, FastAPI, SQLModel, PyJWT, bcrypt
- **Base de datos:** PostgreSQL (Supabase en producción, SQLite local para desarrollo)
- **Autenticación:** JWT con OAuth2 Password Flow
- **Pruebas:** pytest
- **Despliegue:** Render (backend) y Supabase (base de datos)

## Roles y qué puede hacer cada uno

| Rol | Qué hace |
|---|---|
| Guardia | Registra la entrada, autoriza el ingreso, sube documentos y controla el precinto en el egreso |
| Calidad | Aprueba o rechaza los insumos |
| Depósito de insumos | Asigna lugar, marca espera y confirma la descarga |
| Depósito de expedición | Arma las salidas de producto terminado |
| Analista de insumos | Consulta stock y reportes |

## Estructura del repositorio

- `backend/` — API REST (routers, servicios, modelos y pruebas)
- `database/` — esquema de la base de datos (`schema.sql` y `schema.md`)
- `docs/` — propuesta, arquitectura y listado de módulos
- `frontend/` — pendiente

## Cómo correrlo en tu computadora

Requisitos: Python 3.13. Los comandos son para Windows (PowerShell).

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

## Usuarios de demostración

El seed crea un usuario por rol. La contraseña de todos es la que se escribió en `SEED_PASSWORD` dentro del `.env` antes de correr el seed. La clave de la versión online se entrega aparte a quien evalúa el proyecto.

| Rol | Email |
|---|---|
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
- El frontend está pendiente.

## Documentación

- [Propuesta original](docs/propuesta.md)
- [Arquitectura](docs/arquitectura.md)
- [Módulos](docs/modulos.md)
- [Esquema de la base de datos](database/schema.md)