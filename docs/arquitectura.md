# Arquitectura del Proyecto

## Arquitectura elegida

Desarrollamos una API REST separada del frontend, organizada en capas:

- **Backend (FastAPI):** expone los endpoints agrupados por recurso (usuarios, catálogos, turnos, remitos, stock y reportes). La persistencia se maneja con SQLModel contra una base PostgreSQL.
- **Frontend (React + TypeScript):** consume la API y muestra pantallas distintas según el rol del usuario. *Estado: pendiente (ver "Estado actual").*
- **Base de datos (PostgreSQL):** modelo relacional, detallado en `database/schema.md` y reconstruible con `database/schema.sql`.

### Capas del backend

```
Cliente (navegador, Swagger en /docs, o el futuro frontend)
        │  HTTP + JSON
        ▼
routers/   Recibe el pedido, valida los datos (schemas.py) y verifica el rol del usuario.
        ▼
services/  Reglas de negocio: circuito del remito, stock y reportes.
        ▼
models.py  Tablas (SQLModel) → PostgreSQL
```

- Los **routers** no deciden nada de negocio: controlan quién puede entrar y delegan en los **services**.
- Los **services** son los únicos que conocen las reglas. Si una regla cambia, se cambia en un solo lugar.
- La base de datos es la fuente única de verdad: Guardia, Calidad y Depósito consultan el mismo remito y ven el mismo estado real, no una copia desactualizada.

## Decisiones de diseño

- **Máquina de estados del remito.** Los estados y las transiciones permitidas están declarados en una sola tabla (`TRANSICIONES` en `services/remitos.py`). La función `cambiar_estado()` es la única puerta para cambiar el estado: si una transición no está permitida, devuelve un error 409. Así es imposible, por ejemplo, dejar ingresar a un camión que Calidad no aprobó.
- **Defensa en profundidad.** La condición "Calidad aprobó" se vuelve a comprobar en cada paso posterior del circuito, no solo al principio.
- **Bitácora auditable.** Cada cambio de estado agrega una fila en `historial_remito` con quién lo hizo, cuándo y qué detalle. También se registran los intentos de egreso bloqueados por un precinto que no coincide.
- **Stock calculado, no guardado.** No existe un campo "saldo". El stock de cada producto en cada depósito es la suma de las entradas menos la suma de las salidas de `movimientos_stock`. Así no hay un número que alguien pueda retocar, y todo movimiento deja rastro (quién y por qué).
- **Fotos dentro de la base.** Las imágenes y PDF de la documentación del camión se guardan en `documentos_remito` (`BYTEA`), para no depender de un servicio de archivos externo.
- **Esquemas Create / Update / Public.** Cada recurso tiene su planilla de entrada y su planilla de salida (`schemas.py`), de modo que nunca se devuelve, por ejemplo, el hash de una contraseña.

## Seguridad

- **Autenticación:** JWT (OAuth2 Password Flow). El token lleva el id del usuario, su rol y su vencimiento (8 horas).
- **Contraseñas:** se guardan cifradas con bcrypt; nunca en texto plano.
- **Autorización por rol:** cinco roles (guardia, calidad, deposito_insumos, analista_insumos, deposito_expedicion). Cada ventanilla declara qué roles pueden usarla.
- **Códigos de respuesta:** 401 = no se pudo identificar al usuario; 403 = está identificado pero su rol no tiene permiso; 409 = la acción choca con el estado actual (por ejemplo, ingresar sin aprobación o sacar más stock del que hay); 404 = no existe; 422 = datos inválidos.
- **Configuración y secretos:** se leen de variables de entorno (`backend/.env`, que no se sube a GitHub). `backend/.env.example` muestra qué variables hay que definir.
- **Archivos subidos:** solo JPG, PNG, WEBP y PDF, con un máximo de 5 MB.
- **Base de datos:** restricciones `CHECK` y `UNIQUE` como segunda barrera detrás de las reglas del programa, y seguridad por filas (RLS) activada en las 13 tablas para que la API pública de Supabase no exponga datos.

## Concurrencia e integridad

- Cada operación que toca varias tablas (por ejemplo, confirmar una descarga: cambiar el estado, anotar la bitácora y sumar el stock) se ejecuta en **una sola transacción**: o se guarda todo o no se guarda nada.
- Los datos que no pueden repetirse (lote de un producto, patente, DNI, CUIT, email) están protegidos con restricciones `UNIQUE` en la base; un duplicado devuelve un 409.
- **Limitación conocida:** la comprobación de stock disponible y el registro de la salida ocurren en la misma transacción, pero no hay un bloqueo explícito de la fila. Si dos salidas del mismo producto se registraran exactamente al mismo tiempo, ambas podrían pasar el control. En un uso normal de esta fábrica (pocos operadores por depósito) el riesgo es bajo; la mejora sería bloquear el depósito durante la operación.

## Pruebas

El backend tiene pruebas automáticas con pytest (`backend/tests/`) sobre una base de datos en memoria que no toca los datos reales. Cubren el login y los permisos, el circuito de entrada completo (incluido el rechazo de Calidad), el circuito de salida con la verificación del precinto, y las reglas de stock y de reportes. Se ejecutan con `pytest -v` desde la carpeta `backend`.

## Tecnologías

- **Backend:** Python 3.13, FastAPI, SQLModel (SQLAlchemy y Pydantic), PyJWT, bcrypt, Uvicorn.
- **Base de datos:** PostgreSQL (desarrollo local con SQLite; despliegue previsto en Supabase).
- **Pruebas:** pytest y httpx2.
- **Frontend (previsto):** React + TypeScript (Vite), Tailwind CSS, TanStack Query, Zustand, React Router.
- **Despliegue (previsto):** backend en Render o Railway, frontend en Vercel o Netlify, base de datos en Supabase.

## Justificación

Elegimos separar el backend del frontend porque nos permite dividir el trabajo en paralelo entre los dos integrantes del equipo. Además, este es el stack que estamos viendo este cuatrimestre en Programación IV, así que lo vamos a poder profundizar a la vez que lo aplicamos acá.

La separación en capas dentro del backend hace que la lógica de aprobación (Calidad → disponibilidad de depósito → autorización de ingreso) esté centralizada en un solo lugar, sin repetirse en cada pantalla. Esto es importante porque son varias áreas (Guardia, Calidad, Depósito, Analista de Insumos) las que interactúan con el mismo remito en distintos momentos, y necesitamos que todas vean el mismo estado real.

## Estado actual

- **Implementado y probado:** backend completo (autenticación y roles, catálogos, turnos, circuito de entrada y de salida, documentos, stock y reportes), esquema de base de datos reconstruible y 14 pruebas automáticas.
- **Desplegado:** el backend está online en Render (https://turnos-camiones-api.onrender.com/docs) y la base de datos PostgreSQL en Supabase.
- **Pendiente:** frontend y migraciones de la base de datos.

## Fuera de alcance

Quedan fuera del desarrollo: la gestión interna del área de Compras (la negociación con proveedores y la generación de órdenes de compra), las notificaciones automáticas, y el proceso de producción previo a que la mercadería llegue a Expedición ya aprobada.