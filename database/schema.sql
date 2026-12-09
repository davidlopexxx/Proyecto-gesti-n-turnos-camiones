-- Esquema de la base de datos (versión 2), para PostgreSQL.
-- Sistema de Gestión de Turnos, Acceso y Remitos de Camiones.
-- Refleja los modelos de backend/app/models.py.

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(50) NOT NULL CHECK (rol IN ('guardia', 'calidad', 'deposito_insumos', 'analista_insumos', 'deposito_expedicion'))
);

CREATE TABLE proveedores (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    cuit VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(150) NOT NULL,
    tipo VARCHAR(50),
    requiere_prueba_fisica BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE depositos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('insumos', 'expedicion')),
    lugar_disponible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE choferes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    dni VARCHAR(20) NOT NULL UNIQUE,
    telefono VARCHAR(30)
);

CREATE TABLE camiones (
    id SERIAL PRIMARY KEY,
    patente VARCHAR(15) NOT NULL UNIQUE
);

CREATE TABLE turnos (
    id SERIAL PRIMARY KEY,
    fecha_estimada DATE NOT NULL,
    producto_id INTEGER NOT NULL REFERENCES productos(id),
    proveedor_id INTEGER REFERENCES proveedores(id),
    creado_por INTEGER NOT NULL REFERENCES usuarios(id),
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmado', 'cancelado')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE remitos (
    id SERIAL PRIMARY KEY,
    turno_id INTEGER REFERENCES turnos(id),
    camion_id INTEGER NOT NULL REFERENCES camiones(id),
    chofer_id INTEGER NOT NULL REFERENCES choferes(id),
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('entrada', 'salida')),
    numero_remito VARCHAR(50) NOT NULL,
    fecha TIMESTAMPTZ NOT NULL DEFAULT now(),
    numero_precinto VARCHAR(50),
    deposito_id INTEGER REFERENCES depositos(id),
    estado_general VARCHAR(30) NOT NULL DEFAULT 'en_estudio_calidad' CHECK (estado_general IN (
        'en_estudio_calidad', 'aprobado_calidad', 'esperando_lugar', 'listo_para_ingreso',
        'ingresado', 'descargado', 'rechazado', 'preparado', 'egresado'
    )),
    ingresado_en TIMESTAMPTZ,
    descargado_en TIMESTAMPTZ,
    egresado_en TIMESTAMPTZ
);

CREATE TABLE remito_items (
    id SERIAL PRIMARY KEY,
    remito_id INTEGER NOT NULL REFERENCES remitos(id),
    producto_id INTEGER NOT NULL REFERENCES productos(id),
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    unidad VARCHAR(20) NOT NULL,
    numero_lote VARCHAR(50),
    UNIQUE (producto_id, numero_lote)
);

CREATE TABLE validaciones_calidad (
    id SERIAL PRIMARY KEY,
    remito_id INTEGER NOT NULL REFERENCES remitos(id),
    usuario_id INTEGER REFERENCES usuarios(id),
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobado', 'rechazado')),
    motivo_rechazo TEXT,
    resultado_prueba_fisica VARCHAR(20) CHECK (resultado_prueba_fisica IN ('aprobado', 'rechazado')),
    fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT now(),
    fecha_resolucion TIMESTAMPTZ
);

CREATE TABLE movimientos_stock (
    id SERIAL PRIMARY KEY,
    remito_id INTEGER REFERENCES remitos(id),
    producto_id INTEGER NOT NULL REFERENCES productos(id),
    deposito_id INTEGER NOT NULL REFERENCES depositos(id),
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('entrada', 'salida')),
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    fecha TIMESTAMPTZ NOT NULL DEFAULT now(),
    usuario_id INTEGER REFERENCES usuarios(id),
    motivo VARCHAR(200)
);

CREATE TABLE documentos_remito (
    id SERIAL PRIMARY KEY,
    remito_id INTEGER NOT NULL REFERENCES remitos(id),
    nombre_archivo VARCHAR(200) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    tamano INTEGER NOT NULL CHECK (tamano > 0),
    descripcion VARCHAR(200),
    subido_por INTEGER REFERENCES usuarios(id),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
    contenido BYTEA NOT NULL
);

CREATE TABLE historial_remito (
    id SERIAL PRIMARY KEY,
    remito_id INTEGER NOT NULL REFERENCES remitos(id),
    usuario_id INTEGER REFERENCES usuarios(id),
    estado_anterior VARCHAR(30),
    estado_nuevo VARCHAR(30) NOT NULL,
    detalle TEXT,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índices: aceleran las búsquedas más comunes (los campos UNIQUE ya tienen el suyo).
CREATE INDEX idx_turnos_fecha_estimada ON turnos(fecha_estimada);
CREATE INDEX idx_remitos_estado_general ON remitos(estado_general);
CREATE INDEX idx_remitos_fecha ON remitos(fecha);
CREATE INDEX idx_remitos_turno_id ON remitos(turno_id);
CREATE INDEX idx_remitos_camion_id ON remitos(camion_id);
CREATE INDEX idx_remito_items_remito_id ON remito_items(remito_id);
CREATE INDEX idx_validaciones_remito_id ON validaciones_calidad(remito_id);
CREATE INDEX idx_movimientos_producto_deposito ON movimientos_stock(producto_id, deposito_id);
CREATE INDEX idx_movimientos_remito_id ON movimientos_stock(remito_id);
CREATE INDEX idx_documentos_remito_id ON documentos_remito(remito_id);
CREATE INDEX idx_historial_remito_id ON historial_remito(remito_id);

-- Seguridad por filas (RLS): en Supabase, sin esto la API pública de la base
-- dejaría leer y modificar estas tablas a cualquiera que tenga la clave pública.
-- El backend se conecta con el usuario de la base y no se ve afectado.
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE proveedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE depositos ENABLE ROW LEVEL SECURITY;
ALTER TABLE choferes ENABLE ROW LEVEL SECURITY;
ALTER TABLE camiones ENABLE ROW LEVEL SECURITY;
ALTER TABLE turnos ENABLE ROW LEVEL SECURITY;
ALTER TABLE remitos ENABLE ROW LEVEL SECURITY;
ALTER TABLE remito_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE validaciones_calidad ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos_stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE documentos_remito ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial_remito ENABLE ROW LEVEL SECURITY;