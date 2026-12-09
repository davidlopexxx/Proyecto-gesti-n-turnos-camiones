# Listado de Módulos

En base al problema que definimos en la propuesta (control de acceso, validación de calidad y gestión de stock para el ingreso y egreso de camiones), identificamos los siguientes módulos para el desarrollo. La columna **Estado** indica cómo está cada uno hoy.

| Módulo | Descripción | Prioridad | Estado | Dónde está (API) |
|---|---|---|---|---|
| Autenticación y roles | Login con JWT y manejo de roles (Guardia, Calidad, Depósito de Insumos, Analista de Insumos, Depósito de Expedición), cada uno con acceso solo a sus pantallas | MVP | Backend implementado y probado | `POST /auth/login`, `GET /auth/me`, `POST /auth/cambiar-password` |
| Gestión de turnos | Alta de turnos anticipados por el Analista de Insumos (fecha estimada y producto a recibir), y alta manual desde Guardia cuando el camión llega sin turno cargado | MVP | Backend implementado | `/turnos` |
| Control de acceso (Guardia) | Registro del camión y el chofer al llegar, carga de fotos de la documentación, y visualización del estado de aprobación antes de autorizar el ingreso | MVP | Backend implementado y probado | `POST /remitos/entrada`, `POST /remitos/{id}/autorizar-ingreso`, `/remitos/{id}/documentos` |
| Validación de calidad | Carga del resultado del protocolo (pendiente / aprobado / rechazado), registro de la prueba física para productos que la requieren, y motivo de rechazo cuando corresponda | MVP | Backend implementado y probado | `POST /remitos/{id}/validacion` |
| Gestión de depósito de insumos | Visualización de los remitos ya aprobados por Calidad, asignación de la ubicación de descarga según disponibilidad, y marcado de espera si no hay lugar | MVP | Backend implementado y probado | `POST /remitos/{id}/asignar-deposito`, `/marcar-espera`, `/confirmar-descarga` |
| Actualización de stock | Registro de los movimientos de stock generados por cada remito (entrada o salida), y ajustes manuales con motivo | MVP | Backend implementado y probado |