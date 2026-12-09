# Esquema de Base de Datos (versión 2)

Refleja `database/schema.sql` y los modelos de `backend/app/models.py`. Motor: PostgreSQL.

```mermaid
erDiagram
    USUARIOS ||--o{ TURNOS : crea
    PROVEEDORES ||--o{ TURNOS : abastece
    PRODUCTOS ||--o{ TURNOS : contiene
    TURNOS ||--o| REMITOS : origina
    CAMIONES ||--o{ REMITOS : realiza
    CHOFERES ||--o{ REMITOS : conduce
    DEPOSITOS ||--o{ REMITOS : recibe
    REMITOS ||--o{ REMITO_ITEMS : contiene
    PRODUCTOS ||--o{ REMITO_ITEMS : es
    REMITOS ||--o{ VALIDACIONES_CALIDAD : tiene
    USUARIOS ||--o{ VALIDACIONES_CALIDAD : valida
    REMITOS ||--o{ MOVIMIENTOS_STOCK : genera
    PRODUCTOS ||--o{ MOVIMIENTOS_STOCK : es
    DEPOSITOS ||--o{ MOVIMIENTOS_STOCK : registra
    USUARIOS ||--o{ MOVIMIENTOS_STOCK : anota
    REMITOS ||--o{ DOCUMENTOS_REMITO : adjunta
    USUARIOS ||--o{ DOCUMENTOS_REMITO : sube
    REMITOS ||--o{ HISTORIAL_REMITO : registra
    USUARIOS ||--o{ HISTORIAL_REMITO : realiza

    USUARIOS {
        int id PK
        string nombre
        string email
        string password_hash
        string rol
    }
    PROVEEDORES {
        int id PK
        string nombre
        string cuit
    }
    PRODUCTOS {
        int id PK
        string codigo
        string nombre
        string tipo
        boolean requiere_prueba_fisica
    }
    DEPOSITOS {
        int id PK
        string nombre
        string tipo
        boolean lugar_disponible
    }
    CHOFERES {
        int id PK
        string nombre
        string dni
        string telefono
    }
    CAMIONES {
        int id PK
        string patente
    }
    TURNOS {
        int id PK
        date fecha_estimada
        int producto_id FK
        int proveedor_id FK
        int creado_por FK
        string estado
        datetime creado_en
    }
    REMITOS {
        int id PK
        int turno_id FK
        int camion_id FK
        int chofer_id FK
        string tipo
        string numero_remito
        datetime fecha
        string numero_precinto
        int deposito_id FK
        string estado_general
        datetime ingresado_en
        datetime descargado_en
        datetime egresado_en
    }
    REMITO_ITEMS {
        int id PK
        int remito_id FK
        int producto_id FK
        int cantidad
        string unidad
        string numero_lote
    }
    VALIDACIONES_CALIDAD {
        int id PK
        int remito_id FK
        int usuario_id FK
        string estado
        string motivo_rechazo
        string resultado_prueba_fisica
        datetime fecha_inicio
        datetime fecha_resolucion
    }
    MOVIMIENTOS_STOCK {
        int id PK
        int remito_id FK
        int producto_id FK
        int deposito_id FK
        string tipo
        int cantidad
        datetime fecha
        int usuario_id FK
        string motivo
    }
    DOCUMENTOS_REMITO {
        int id PK
        int remito_id FK
        string nombre_archivo
        string content_type
        int tamano
        string descripcion
        int subido_por FK
        datetime creado_en
        bytea contenido
    }
    HISTORIAL_REMITO {
        int id PK
        int remito_id FK
        int usuario_id FK
        string estado_anterior
        string estado_nuevo
        string detalle
        datetime creado_en
    }
```

## Notas sobre campos clave

- **Fechas y horas**: todos los momentos se guardan como `TIMESTAMPTZ` (fecha, hora y zona horaria). Solo `TURNOS.fecha_estimada` es una fecha sin hora, porque es el día previsto de llegada.
- **`TURNOS.estado`**: `pendiente` / `confirmado` / `cancelado`. Lo carga el Analista de Insumos al coordinar una entrega con el proveedor, o la Guardia si el camión llega sin turno previo.
- **`VALIDACIONES_CALIDAD.estado`**: `pendiente` / `aprobado` / `rechazado`. Mientras está en `pendiente`, el camión "está en estudio".
- **`VALIDACIONES_CALIDAD.motivo_rechazo`**: se completa solo si `estado = rechazado`. Es lo que la Guardia consulta para informarle al chofer por qué no puede ingresar.
- **`VALIDACIONES_CALIDAD.resultado_prueba_fisica`**: solo aplica a productos con `requiere_prueba_fisica = true` (azúcar, leche en polvo); queda nulo para el resto.
- **`DEPOSITOS.lugar_disponible`**: lo controla el Depósito de Insumos antes de asignar una ubicación al remito.
- **`REMITOS.estado_general`**: la base solo acepta nueve estados.
  - Entrada: `en_estudio_calidad` → `aprobado_calidad` → (`esperando_lugar` →) `listo_para_ingreso` → `ingresado` → `descargado`. Si Calidad no aprueba, el remito queda en `rechazado`.
  - Salida: `preparado` → `egresado`.
- **`REMITOS.numero_precinto`**: solo en remitos de salida. La Guardia lo compara con el que lee en el camión antes de dejarlo salir.
- **`REMITOS.ingresado_en`, `descargado_en`, `egresado_en`**: la hora de cada hito. Son la base de los tiempos promedio de los reportes.
- **`MOVIMIENTOS_STOCK`**: no se guarda un saldo. El stock de cada producto en cada depósito se calcula sumando las entradas y restando las salidas. `usuario_id` y `motivo` dejan constancia de quién hizo un ajuste manual y por qué (en esos casos `remito_id` queda vacío).
- **`DOCUMENTOS_REMITO`**: fotos y PDF de la documentación del camión. Se guardan dentro de la propia base (`BYTEA`) para no depender de un servicio de archivos externo.
- **`HISTORIAL_REMITO`**: bitácora auditable. Cada cambio de estado agrega una fila con quién lo hizo y cuándo. También registra los intentos de egreso bloqueados por un precinto que no coincide (en ese caso el estado anterior y el nuevo son iguales).
- **Seguridad**: la seguridad por filas (RLS) está activada en las 13 tablas, para que la API pública de Supabase no exponga datos.