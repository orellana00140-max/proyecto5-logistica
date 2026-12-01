-- ============================================================================
-- PROYECTO 5: SISTEMA DE GESTIÓN LOGÍSTICA Y PAQUETERÍA (PostgreSQL)
-- Arquitectura B: Node.js + Express + PostgreSQL (Normalizado 3FN)
-- ============================================================================

-- Limpieza previa por si se vuelve a ejecutar
DROP TABLE IF EXISTS bitacora CASCADE;
DROP TABLE IF EXISTS facturas CASCADE;
DROP TABLE IF EXISTS historial_tracking CASCADE;
DROP TABLE IF EXISTS envios CASCADE;
DROP TABLE IF EXISTS paquetes CASCADE;
DROP TABLE IF EXISTS tarifas CASCADE;
DROP TABLE IF EXISTS estados CASCADE;
DROP TABLE IF EXISTS sucursales CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

-- ============================================================================
-- 1. SEGURIDAD Y AUDITORÍA (Integrante 1)
-- ============================================================================

CREATE TABLE roles (
    id_rol SERIAL PRIMARY KEY,
    nombre_rol VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(150),
    estado BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE usuarios (
    id_usuario SERIAL PRIMARY KEY,
    id_rol INT NOT NULL REFERENCES roles(id_rol) ON UPDATE CASCADE,
    nombre_completo VARCHAR(120) NOT NULL,
    correo VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(25),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bitacora (
    id_bitacora SERIAL PRIMARY KEY,
    id_usuario INT REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    modulo VARCHAR(60) NOT NULL,
    accion VARCHAR(100) NOT NULL,
    descripcion TEXT,
    ip_origen VARCHAR(45),
    fecha_hora TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 2. CLIENTES Y SUCURSALES (Integrante 2)
-- ============================================================================

CREATE TABLE clientes (
    id_cliente SERIAL PRIMARY KEY,
    id_usuario INT UNIQUE REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    tipo_documento VARCHAR(20) NOT NULL DEFAULT 'DNI',
    numero_documento VARCHAR(30) NOT NULL UNIQUE,
    nombre_completo VARCHAR(120) NOT NULL,
    telefono VARCHAR(25) NOT NULL,
    correo VARCHAR(120),
    direccion TEXT NOT NULL,
    ciudad VARCHAR(80) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sucursales (
    id_sucursal SERIAL PRIMARY KEY,
    codigo_sucursal VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    ciudad VARCHAR(80) NOT NULL,
    departamento VARCHAR(80) NOT NULL,
    direccion TEXT NOT NULL,
    telefono VARCHAR(25),
    activa BOOLEAN NOT NULL DEFAULT TRUE
);

-- ============================================================================
-- 3. PAQUETES Y TARIFAS (Integrante 3)
-- ============================================================================

CREATE TABLE tarifas (
    id_tarifa SERIAL PRIMARY KEY,
    nombre_tarifa VARCHAR(80) NOT NULL UNIQUE,
    peso_min_kg NUMERIC(10,2) NOT NULL CHECK (peso_min_kg >= 0),
    peso_max_kg NUMERIC(10,2) NOT NULL CHECK (peso_max_kg > peso_min_kg),
    precio_base NUMERIC(10,2) NOT NULL CHECK (precio_base >= 0),
    precio_kg_extra NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (precio_kg_extra >= 0),
    activa BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE paquetes (
    id_paquete SERIAL PRIMARY KEY,
    descripcion VARCHAR(200) NOT NULL,
    peso_kg NUMERIC(10,2) NOT NULL CHECK (peso_kg > 0),
    largo_cm NUMERIC(10,2) NOT NULL CHECK (largo_cm > 0),
    ancho_cm NUMERIC(10,2) NOT NULL CHECK (ancho_cm > 0),
    alto_cm NUMERIC(10,2) NOT NULL CHECK (alto_cm > 0),
    valor_declarado NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (valor_declarado >= 0),
    fragil BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 4. ENVÍOS, ESTADOS Y TRAZABILIDAD (Integrantes 4 y 5)
-- ============================================================================

CREATE TABLE estados (
    id_estado SERIAL PRIMARY KEY,
    orden_secuencia INT NOT NULL UNIQUE,
    nombre_estado VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(150)
);

CREATE TABLE envios (
    id_envio SERIAL PRIMARY KEY,
    codigo_tracking VARCHAR(30) NOT NULL UNIQUE,
    id_remitente INT NOT NULL REFERENCES clientes(id_cliente),
    id_destinatario INT NOT NULL REFERENCES clientes(id_cliente),
    id_paquete INT NOT NULL UNIQUE REFERENCES paquetes(id_paquete),
    id_sucursal_origen INT NOT NULL REFERENCES sucursales(id_sucursal),
    id_sucursal_destino INT NOT NULL REFERENCES sucursales(id_sucursal),
    id_tarifa INT NOT NULL REFERENCES tarifas(id_tarifa),
    id_estado_actual INT NOT NULL REFERENCES estados(id_estado),
    id_usuario_registro INT NOT NULL REFERENCES usuarios(id_usuario),
    direccion_entrega TEXT NOT NULL,
    costo_envio NUMERIC(10,2) NOT NULL CHECK (costo_envio >= 0),
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_estimada_entrega DATE,
    CONSTRAINT chk_remitente_destinatario CHECK (id_remitente <> id_destinatario)
);

CREATE TABLE historial_tracking (
    id_historial SERIAL PRIMARY KEY,
    id_envio INT NOT NULL REFERENCES envios(id_envio) ON DELETE CASCADE,
    id_estado INT NOT NULL REFERENCES estados(id_estado),
    id_sucursal INT REFERENCES sucursales(id_sucursal),
    id_usuario_responsable INT NOT NULL REFERENCES usuarios(id_usuario),
    observacion TEXT,
    fecha_hora TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 5. FACTURACIÓN (Integrante 6)
-- ============================================================================

CREATE TABLE facturas (
    id_factura SERIAL PRIMARY KEY,
    numero_factura VARCHAR(30) NOT NULL UNIQUE,
    id_envio INT NOT NULL UNIQUE REFERENCES envios(id_envio),
    id_cliente_facturar INT NOT NULL REFERENCES clientes(id_cliente),
    subtotal NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0),
    impuesto NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (impuesto >= 0),
    total NUMERIC(10,2) NOT NULL CHECK (total >= 0),
    metodo_pago VARCHAR(40) NOT NULL DEFAULT 'Efectivo',
    estado_pago VARCHAR(20) NOT NULL DEFAULT 'Pagada' CHECK (estado_pago IN ('Pendiente', 'Pagada', 'Anulada')),
    fecha_emision TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- ÍNDICES PARA BÚSQUEDAS Y RENDIMIENTO
-- ============================================================================
CREATE INDEX idx_envios_tracking ON envios(codigo_tracking);
CREATE INDEX idx_envios_estado ON envios(id_estado_actual);
CREATE INDEX idx_historial_envio ON historial_tracking(id_envio);
CREATE INDEX idx_clientes_documento ON clientes(numero_documento);

-- ============================================================================
-- DATOS INICIALES OBLIGATORIOS Y DE PRUEBA
-- ============================================================================

-- Roles obligatorios del Proyecto 5
INSERT INTO roles (nombre_rol, descripcion) VALUES
('Administrador', 'Control total del sistema, usuarios, tarifas, sucursales y reportes'),
('Operador', 'Registro de clientes, paquetes, envíos, actualización de tracking y facturación'),
('Cliente', 'Consulta de envíos propios y trazabilidad por número de seguimiento');

-- Flujo logístico obligatorio con orden secuencial estricto
INSERT INTO estados (orden_secuencia, nombre_estado, descripcion) VALUES
(1, 'Registrado', 'Paquete y orden de envío registrados en el sistema'),
(2, 'Recibido en bodega', 'Paquete verificado e ingresado en bodega de origen'),
(3, 'En tránsito', 'Envío despachado en ruta hacia ciudad o sucursal de destino'),
(4, 'En distribución', 'Paquete asignado a repartidor local para entrega final'),
(5, 'Entregado', 'Paquete recibido conforme por el destinatario');

-- Usuarios de prueba (recuerden reemplazar password_hash por hashes reales de bcrypt desde Node)
INSERT INTO usuarios (id_rol, nombre_completo, correo, password_hash, telefono) VALUES
(1, 'Roussi Cortes', 'admin@logistica.hn', '$2b$10$EjemploHashBcryptAdmin1234567890123456789012', '9900-1122'),
(2, 'Carlos Mendoza', 'operador@logistica.hn', '$2b$10$EjemploHashBcryptOperador1234567890123456789', '9900-3344'),
(3, 'Ana Martínez', 'cliente@logistica.hn', '$2b$10$EjemploHashBcryptCliente12345678901234567890', '9900-5566');

-- Sucursales
INSERT INTO sucursales (codigo_sucursal, nombre, ciudad, departamento, direccion, telefono) VALUES
('SUC-ROA', 'Agencia Principal Roatán', 'Coxen Hole, Roatán', 'Islas de la Bahía', 'Barrio El Centro, Calle Principal', '2445-1010'),
('SUC-SPS', 'Centro Logístico San Pedro Sula', 'San Pedro Sula', 'Cortés', 'Boulevard del Norte, Bodega 4', '2550-2020'),
('SUC-TGU', 'Hub Central Tegucigalpa', 'Tegucigalpa', 'Francisco Morazán', 'Anillo Periférico, Col. Loarque', '2230-3030');

-- Tarifas
INSERT INTO tarifas (nombre_tarifa, peso_min_kg, peso_max_kg, precio_base, precio_kg_extra) VALUES
('Sobre / Paquete Ligero (0 - 2 kg)', 0.00, 2.00, 120.00, 0.00),
('Paquete Estándar (2.01 - 10 kg)', 2.01, 10.00, 220.00, 25.00),
('Carga Mediana (10.01 - 30 kg)', 10.01, 30.00, 450.00, 20.00);

-- Clientes de prueba
INSERT INTO clientes (id_usuario, tipo_documento, numero_documento, nombre_completo, telefono, correo, direccion, ciudad) VALUES
(3, 'DNI', '1101-2000-00123', 'Ana Martínez', '9900-5566', 'cliente@logistica.hn', 'Col. Los Maestros, Roatán', 'Roatán'),
(NULL, 'DNI', '0501-1995-04567', 'Luis Fernando Gómez', '8877-6655', 'lgomez@correo.hn', 'Col. Trejo, 10 Calle, San Pedro Sula', 'San Pedro Sula'),
(NULL, 'RTN', '08019020123456', 'Comercial El Faro S. de R.L.', '2232-8899', 'compras@elfaro.hn', 'Blvd. Morazán, Tegucigalpa', 'Tegucigalpa');

-- Paquetes de prueba
INSERT INTO paquetes (descripcion, peso_kg, largo_cm, ancho_cm, alto_cm, valor_declarado, fragil) VALUES
('Caja con repuestos electrónicos', 3.50, 30.00, 25.00, 20.00, 4500.00, TRUE),
('Documentos legales certificados', 0.50, 32.00, 24.00, 2.00, 500.00, FALSE);

-- Envíos de prueba
INSERT INTO envios (codigo_tracking, id_remitente, id_destinatario, id_paquete, id_sucursal_origen, id_sucursal_destino, id_tarifa, id_estado_actual, id_usuario_registro, direccion_entrega, costo_envio, fecha_estimada_entrega) VALUES
('TRK-2026-00001', 1, 2, 1, 1, 2, 2, 3, 2, 'Col. Trejo, 10 Calle, Casa #14, San Pedro Sula', 257.50, CURRENT_DATE + INTERVAL '2 days'),
('TRK-2026-00002', 2, 3, 2, 2, 3, 1, 5, 2, 'Blvd. Morazán, Edificio Torre Blanca, Piso 3, Tegucigalpa', 120.00, CURRENT_DATE);

-- Historial de trazabilidad (demostrando secuencia válida)
INSERT INTO historial_tracking (id_envio, id_estado, id_sucursal, id_usuario_responsable, observacion) VALUES
(1, 1, 1, 2, 'Envío registrado en ventanilla Roatán'),
(1, 2, 1, 2, 'Paquete verificado y embalado en bodega Roatán'),
(1, 3, 1, 2, 'Despachado en ruta marítima/terrestre hacia San Pedro Sula'),
(2, 1, 2, 2, 'Sobre registrado en agencia San Pedro Sula'),
(2, 2, 2, 2, 'Ingresado a bodega de clasificación'),
(2, 3, 2, 2, 'En tránsito hacia Tegucigalpa'),
(2, 4, 3, 2, 'Asignado a mensajero local en Tegucigalpa'),
(2, 5, 3, 2, 'Entregado y firmado en recepción');

-- Facturas de prueba (ISV 15% incluido en cálculo)
INSERT INTO facturas (numero_factura, id_envio, id_cliente_facturar, subtotal, impuesto, total, metodo_pago, estado_pago) VALUES
('FAC-2026-00001', 1, 1, 257.50, 38.63, 296.13, 'Tarjeta', 'Pagada'),
('FAC-2026-00002', 2, 2, 120.00, 18.00, 138.00, 'Efectivo', 'Pagada');

-- Registro inicial en bitácora
INSERT INTO bitacora (id_usuario, modulo, accion, descripcion, ip_origen) VALUES
(1, 'Sistema', 'Inicialización BD', 'Carga inicial de estructura 3FN y datos de prueba del Proyecto 5', '127.0.0.1');