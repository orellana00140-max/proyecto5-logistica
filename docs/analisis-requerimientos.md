# Análisis de requerimientos — Sistema de Gestión Logística y Paquetería

**Proyecto 5 · Responsable del documento: Persona 2**

## 1. Propósito y alcance

El sistema permite a una empresa de paquetería en Honduras registrar clientes, paquetes y envíos, dar seguimiento al recorrido de cada paquete por sucursales, y facturar el servicio. Tiene tres tipos de usuario (Administrador, Operador y Cliente) y funciona como aplicación web (frontend con Vite + Bootstrap, API REST con Node.js + Express, base de datos PostgreSQL).

**Fuera de alcance:** pagos en línea, geolocalización en tiempo real, aplicación móvil nativa e integración con aduanas.

## 2. Roles de usuario

| Rol | Qué puede hacer |
|---|---|
| Administrador | Control total: usuarios, sucursales, tarifas, clientes, envíos, tracking, facturas, reportes y bitácora. |
| Operador | Registra clientes, paquetes y envíos; actualiza el tracking; emite facturas; consulta sucursales, dashboard y reportes. |
| Cliente | Consulta sus envíos y el tracking mediante el código de seguimiento. |

## 3. Requerimientos funcionales

### 3.1 Seguridad y usuarios (Persona 1)

| ID | Requerimiento |
|---|---|
| RF-01 | El sistema debe autenticar usuarios con correo y contraseña y emitir un token JWT con vigencia limitada. |
| RF-02 | El sistema debe restringir cada endpoint y cada pantalla según el rol del usuario. |
| RF-03 | El Administrador debe poder crear, editar, activar y desactivar usuarios, y restablecer contraseñas. |
| RF-04 | Todo usuario debe poder consultar su perfil y cambiar su propia contraseña. |
| RF-05 | El sistema debe registrar en una bitácora la acción, el módulo, el usuario, la IP y la fecha de las operaciones relevantes. |

### 3.2 Clientes (Persona 2)

| ID | Requerimiento |
|---|---|
| RF-06 | El sistema debe permitir registrar un cliente con tipo de documento (DNI, RTN o Pasaporte), número de documento, nombre o razón social, teléfono, correo (opcional), dirección y ciudad. |
| RF-07 | El número de documento debe ser único; si ya existe, el sistema debe rechazar el registro con un mensaje claro. |
| RF-08 | El sistema debe permitir editar los datos de un cliente. |
| RF-09 | El sistema debe listar clientes con paginación y búsqueda por nombre, documento, correo o teléfono, con filtros por tipo de documento y estado. |
| RF-10 | Un cliente no se elimina: se activa o desactiva. No se puede desactivar un cliente que tenga envíos en curso (como remitente o destinatario). |
| RF-11 | Administrador y Operador pueden gestionar clientes; el rol Cliente no tiene acceso a este módulo. |

### 3.3 Sucursales (Persona 2)

| ID | Requerimiento |
|---|---|
| RF-12 | El Administrador debe poder registrar una sucursal con código único (ej. SUC-TGU), nombre, ciudad, departamento, dirección y teléfono opcional. |
| RF-13 | El departamento debe pertenecer a los 18 departamentos de Honduras. |
| RF-14 | El Administrador debe poder editar, activar y desactivar sucursales. No se puede desactivar una sucursal con envíos en curso (origen o destino). |
| RF-15 | Administrador y Operador deben poder consultar el listado de sucursales con paginación, búsqueda y filtros por departamento y estado, porque Envíos lo necesita para elegir origen y destino. |

### 3.4 Paquetes y tarifas (Persona 3)

| ID | Requerimiento |
|---|---|
| RF-16 | El sistema debe registrar paquetes con descripción, peso, dimensiones, valor declarado e indicador de frágil. |
| RF-17 | El Administrador debe gestionar tarifas por rango de peso, con precio base y precio por kg extra. |
| RF-18 | El sistema debe calcular el costo del envío a partir del peso del paquete y la tarifa aplicable. |

### 3.5 Envíos (Persona 4)

| ID | Requerimiento |
|---|---|
| RF-19 | El sistema debe registrar un envío con remitente, destinatario, paquete, sucursal de origen y destino, tarifa y dirección de entrega. |
| RF-20 | Remitente y destinatario deben ser clientes distintos. |
| RF-21 | El sistema debe generar automáticamente un código de seguimiento único con formato `TRK-AAAA-#####`. |
| RF-22 | El sistema debe listar envíos con filtros y paginación. |

### 3.6 Trazabilidad y tracking (Persona 5)

| ID | Requerimiento |
|---|---|
| RF-23 | El estado de un envío debe avanzar solo en la secuencia: Registrado → Recibido en bodega → En tránsito → En distribución → Entregado. |
| RF-24 | Cada cambio de estado debe guardarse en el historial con fecha, sucursal, responsable y observación, dentro de una transacción. |
| RF-25 | Cualquier usuario autenticado debe poder consultar un envío por su código y ver su línea de tiempo. |

### 3.7 Facturación, dashboard y reportes (Persona 6)

| ID | Requerimiento |
|---|---|
| RF-26 | El sistema debe emitir una factura por envío, con subtotal, ISV (15 %), total, método y estado de pago. |
| RF-27 | El dashboard debe mostrar indicadores clave (envíos por estado, ingresos, clientes y sucursales activas). |
| RF-28 | El sistema debe generar reportes exportables (Excel y PDF) filtrables por fecha, estado y sucursal. |

## 4. Requerimientos no funcionales

| ID | Categoría | Requerimiento |
|---|---|---|
| RNF-01 | Seguridad | Las contraseñas se almacenan con hash bcrypt; nunca en texto plano. |
| RNF-02 | Seguridad | Toda consulta SQL es parametrizada para evitar inyección SQL. |
| RNF-03 | Seguridad | Todo texto proveniente de la API que se muestre con `innerHTML` se escapa para evitar XSS. |
| RNF-04 | Seguridad | Las credenciales y secretos (`.env`) no se suben al repositorio. |
| RNF-05 | Seguridad | Se usan cabeceras de seguridad (Helmet) y validación de entrada en el servidor, además de la validación en el navegador. |
| RNF-06 | Usabilidad | La interfaz está en español, es responsiva (Bootstrap) y muestra mensajes de error comprensibles. |
| RNF-07 | Rendimiento | Los listados se paginan (10 registros por defecto, máximo 100) y las búsquedas frecuentes cuentan con índices. |
| RNF-08 | Integridad | La base de datos está normalizada en 3FN y usa llaves foráneas y restricciones `CHECK` y `UNIQUE`. |
| RNF-09 | Consistencia | Toda respuesta de la API usa el formato `{ ok, mensaje, data }`. |
| RNF-10 | Mantenibilidad | El backend sigue la arquitectura por capas routes → controllers → services → models; el frontend separa páginas, servicios y componentes reutilizables. |
| RNF-11 | Trazabilidad | Las operaciones de creación, edición y cambio de estado quedan registradas en la bitácora. |
| RNF-12 | Portabilidad | El sistema corre en cualquier equipo con Node.js 20+ y PostgreSQL 14+. |
| RNF-13 | Colaboración | El trabajo se organiza en ramas por integrante, con commits frecuentes y Pull Requests hacia `main`. |

## 5. Reglas de negocio

1. El número de documento de un cliente es único en todo el sistema.
2. El código de una sucursal es único y se guarda en mayúsculas.
3. Los clientes y las sucursales se desactivan, nunca se borran, para conservar el historial de envíos.
4. No se puede desactivar un cliente o una sucursal mientras tenga envíos que aún no llegaron al estado "Entregado".
5. Un envío no puede tener el mismo cliente como remitente y destinatario.
6. Solo el Administrador crea, edita o desactiva sucursales; el Operador solo las consulta.

## 6. Casos de uso principales (módulo Clientes y Sucursales)

| Caso de uso | Actor | Flujo principal | Flujo alterno |
|---|---|---|---|
| Registrar cliente | Operador / Administrador | Abre Clientes → "Nuevo cliente" → llena el formulario → Guardar → el cliente aparece en la lista. | Documento duplicado o datos inválidos: se muestra el error dentro del formulario. |
| Buscar cliente | Operador / Administrador | Escribe nombre, documento, correo o teléfono → la lista se filtra. | Sin coincidencias: "No se encontraron clientes". |
| Desactivar cliente | Operador / Administrador | Pulsa "Desactivar" → confirma → el estado cambia a Inactivo. | Tiene envíos en curso: el sistema lo impide y explica el motivo. |
| Registrar sucursal | Administrador | Abre Sucursales → "Nueva sucursal" → llena el formulario → Guardar. | Código duplicado o departamento inválido: se muestra el error. |
| Consultar sucursales | Operador | Abre Sucursales → filtra por departamento o estado. | El Operador no ve los botones de crear, editar ni desactivar. |

## 7. Criterios de aceptación (Clientes y Sucursales)

1. Un cliente con documento repetido no se puede registrar (respuesta 409).
2. Un teléfono con letras o un correo mal escrito se rechaza con un mensaje claro (respuesta 400).
3. Un Operador no puede crear sucursales (respuesta 403) y un usuario con rol Cliente no puede ver el listado de clientes (respuesta 403).
4. Desactivar un cliente o una sucursal con envíos en curso devuelve 409 con la cantidad de envíos.
5. Cada alta, edición y cambio de estado queda registrado en la bitácora.
6. Los listados paginan correctamente y los filtros se pueden combinar.

## 8. Endpoints de este módulo

| Método | Ruta | Acceso |
|---|---|---|
| GET, POST | /api/clientes | Administrador, Operador |
| GET, PUT | /api/clientes/:id | Administrador, Operador |
| PATCH | /api/clientes/:id/estado | Administrador, Operador |
| GET | /api/sucursales, /api/sucursales/:id | Administrador, Operador |
| POST | /api/sucursales | Administrador |
| PUT | /api/sucursales/:id | Administrador |
| PATCH | /api/sucursales/:id/estado | Administrador |

Parámetros de los listados: `pagina`, `limite`, `busqueda`; en clientes además `tipo_documento` y `activo`; en sucursales además `departamento` y `activa`.
