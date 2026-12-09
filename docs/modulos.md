# Listado de Módulos

En base al problema que definimos en la propuesta (control de acceso, validación de calidad y gestión de stock para el ingreso y egreso de camiones), identificamos los siguientes módulos para el desarrollo. La columna **Estado** indica cómo está cada uno hoy.

| Módulo | Descripción | Prioridad | Estado | Dónde está (API) |
|---|---|---|---|---|
| Autenticación y roles | Login con JWT y manejo de roles (Guardia, Calidad, Depósito de Insumos, Analista de Insumos, Depósito de Expedición), cada uno con acceso solo a sus pantallas | MVP | Backend implementado y probado | `POST /auth/login`, `GET /auth/me`, `POST /auth/cambiar-password` |
| Gestión de turnos | Alta de turnos anticipados por el Analista de Insumos (fecha estimada y producto a recibir), y alta manual desde Guardia cuando el camión llega sin turno cargado | MVP | Backend implementado | `/turnos` |
| Control de acceso (Guardia) | Registro del camión y el chofer al llegar, carga de fotos de la documentación, y visualización del estado de aprobación antes de autorizar el ingreso | MVP | Backend implementado y probado | `POST /remitos/entrada`, `POST /remitos/{id}/autorizar-ingreso`, `/remitos/{id}/documentos` |
| Validación de calidad | Carga del resultado del protocolo (pendiente / aprobado / rechazado), registro de la prueba física para productos que la requieren, y motivo de rechazo cuando corresponda | MVP | Backend implementado y probado | `POST /remitos/{id}/validacion` |
| Gestión de depósito de insumos | Visualización de los remitos ya aprobados por Calidad, asignación de la ubicación de descarga según disponibilidad, y marcado de espera si no hay lugar | MVP | Backend implementado y probado | `POST /remitos/{id}/asignar-deposito`, `/marcar-espera`, `/confirmar-descarga` |
| Actualización de stock | Registro de los movimientos de stock generados por cada remito (entrada o salida), y ajustes manuales con motivo | MVP | Backend implementado y probado | Automático en los remitos; `GET /stock/movimientos`, `POST /stock/movimientos` |
| Panel del Analista de Insumos | Vista del stock disponible por depósito, para decidir qué reponer | MVP | Backend implementado y probado | `GET /stock` |
| Remitos de salida (Expedición) | Alta del remito de salida con el detalle de productos, cantidad de cajas y número de precinto | Nice to have | Backend implementado y probado | `POST /remitos/salida` |
| Verificación de precintos en salida | Chequeo de que el precinto físico coincida con el declarado en el remito antes de dejar salir al camión | Nice to have | Backend implementado y probado | `POST /remitos/{id}/egreso` |
| Reportes básicos | Indicadores simples como tiempo de espera promedio o cantidad de camiones rechazados en un período, y conciliación entre lo recibido y lo despachado | Nice to have | Backend implementado y probado | `GET /reportes/resumen`, `GET /reportes/conciliacion` |
| Usuarios y catálogos | Alta, modificación y baja de usuarios, proveedores, productos, depósitos, choferes y camiones | Agregado durante el desarrollo | Backend implementado | `/usuarios`, `/proveedores`, `/productos`, `/depositos`, `/choferes`, `/camiones` |
| Bitácora de auditoría | Registro de quién cambió el estado de cada remito y cuándo, incluidos los intentos de egreso bloqueados | Agregado durante el desarrollo | Backend implementado y probado | `GET /remitos/{id}/historial` |
| Notificaciones automáticas entre áreas | Avisos cuando cambia el estado de un remito | Fuera de alcance | No se desarrolla | — |
| Gestión de órdenes de compra | Seguimiento de los tickets que el Analista de Insumos envía al área de Compras (externa a la empresa en cuanto a este sistema) | Fuera de alcance | No se desarrolla | — |

Priorizamos los módulos de la entrada (turnos, control de acceso y validación de calidad) porque son los que resuelven el problema central que planteamos: hoy nadie puede confirmar de forma rápida y confiable si un camión ya fue aprobado por Calidad antes de descargarlo. Los módulos de Expedición y reportes estaban previstos como segunda etapa y finalmente también quedaron implementados en el backend.

## Estado de las pantallas (frontend)

Las pantallas para cada rol todavía no están desarrolladas. Hoy todas las funciones se pueden usar y probar desde la documentación interactiva de la API (`/docs`, Swagger).

El backend ya está desplegado online, así que no hace falta instalar nada para probarlo: https://turnos-camiones-api.onrender.com/docs (plan gratuito de Render: si estuvo un rato sin uso, la primera visita tarda cerca de un minuto).