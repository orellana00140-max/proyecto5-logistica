# Manual técnico — Sistema de Gestión Logística y Paquetería

## 1. Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | Vite, JavaScript (módulos ES), Bootstrap 5, Axios, Chart.js |
| Backend | Node.js, Express 5, express-validator, JWT, bcrypt, helmet, cors |
| Base de datos | PostgreSQL (3FN) con el paquete `pg` |
| Exportación | exceljs (Excel) y pdfkit (PDF) |

Arquitectura en capas en el backend: **routes → controllers → services → models**. Ver `docs/diagramas/arquitectura.md` y el diagrama entidad-relación en `docs/diagramas/`.

## 2. Estructura del repositorio

```
Proyecto5-Logistica/
├── backend/src/
│   ├── app.js · server.js
│   ├── config/        conexión a BD y variables de entorno
│   ├── middlewares/   auth (JWT), roles, validación, errores
│   ├── routes/ controllers/ services/ models/
│   ├── utils/         bitácora, respuestas, paginación, AppError
│   └── scripts/       seed-passwords.js
├── frontend/src/
│   ├── main.js · router.js · rutas.js
│   ├── components/    navbar, sidebar, tabla, paginación, modal
│   ├── pages/         una carpeta por módulo
│   ├── services/      una llamada a la API por módulo
│   └── utils/         auth, escapeHTML, validaciones
├── database/logistica.sql
└── docs/              api (Postman), diagramas, manuales
```

## 3. Instalación

Requisitos: Node.js 20+, PostgreSQL 14+, Git.

1. Crear la base `logistica` en PostgreSQL y ejecutar `database/logistica.sql`.
2. Backend:
   ```
   cd backend
   npm install
   copy .env.example .env      (en Linux/Mac: cp)
   ```
   Editar `.env`:
   ```
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=logistica
   DB_USER=postgres
   DB_PASSWORD=su_clave
   JWT_SECRET=texto_largo_y_dificil
   JWT_EXPIRES_IN=8h
   ```
3. Generar contraseñas reales de los usuarios de prueba (una sola vez): `node src/scripts/seed-passwords.js`
4. Iniciar: `npm run dev` (API en `http://localhost:3000/api/salud`).
5. Frontend: `cd frontend && npm install && npm run dev` (web en `http://localhost:5173`). Vite redirige `/api` al puerto 3000.

Usuarios de prueba: `admin@logistica.hn / Admin123*`, `operador@logistica.hn / Operador123*`, `cliente@logistica.hn / Cliente123*`.

## 4. Seguridad

- **Autenticación:** JWT en el encabezado `Authorization: Bearer <token>`; contraseñas con bcrypt.
- **Autorización por rol:** `permitirRoles(...)` en cada ruta (Administrador, Operador, Cliente).
- **Validación:** express-validator en las rutas; errores devueltos como `{ ok:false, mensaje, detalles }`.
- **SQL:** siempre parametrizado (`$1, $2…`).
- **XSS:** todo texto insertado en `innerHTML` pasa por `escapeHTML`.
- **Auditoría:** `utils/bitacora.js` registra acciones relevantes en la tabla `bitacora`.
- **Cabeceras:** `helmet`; CORS habilitado.

## 5. Formato de la API

- Base: `/api`. Éxito: `{ "ok": true, "mensaje": "...", "data": ... }`.
- Listados paginados: `?pagina=1&limite=10` → `data: { items, paginacion:{ pagina, limite, total, totalPaginas } }`.
- Colección completa en `docs/api/Proyecto5-Logistica.postman_collection.json`.

| Módulo | Endpoints principales | Roles |
|---|---|---|
| Auth | `POST /auth/login`, `GET /auth/perfil`, `PUT /auth/password` | todos |
| Usuarios / Roles / Bitácora | `/usuarios`, `/roles`, `/bitacora` | Administrador |
| Clientes | CRUD + `PATCH /:id/estado` | Admin, Operador |
| Sucursales | lectura Admin/Operador; escritura Admin | |
| Paquetes | CRUD | Admin, Operador |
| Tarifas | lectura Admin/Operador; escritura Admin | |
| Envíos | `GET /`, `GET /catalogos`, `GET /:id`, `POST /` | Admin, Operador |
| Tracking | `GET /estados`, `GET /:codigo`, `POST /estado` | consulta: todos; cambio: Admin, Operador |
| Facturas | `GET /`, `/pendientes`, `/:id`, `/:id/pdf`, `POST /`, `PATCH /:id/estado` | Admin, Operador (anular: Admin) |
| Dashboard | `GET /dashboard` | Admin, Operador |
| Reportes | `GET /reportes/:tipo` y `/:tipo/exportar?formato=excel\|pdf` | Admin, Operador |

## 6. Reglas de negocio implementadas

- **Código de envío:** `TRK-AAAA-#####`, correlativo por año, protegido con `pg_advisory_xact_lock` para evitar duplicados concurrentes.
- **Costo de envío:** precio base de la tarifa + (kg que exceden el inicio del rango × precio por kg extra).
- **Tracking:** secuencia estricta `Registrado → Recibido en bodega → En tránsito → En distribución → Entregado`; el cambio de estado y su historial se guardan en una transacción.
- **Facturación:** una factura por envío; `subtotal = costo_envio`, `ISV = 15 %`, `total = subtotal + ISV`; número `FAC-AAAA-#####`. Solo se factura al remitente o al destinatario. Estados: `Pendiente → Pagada | Anulada`, `Pagada → Anulada`; `Anulada` es final.
- **Reportes:** envíos (fecha, estado, sucursal), ingresos (fecha) y envíos por sucursal; exportables a Excel y PDF.

## 7. Flujo de trabajo en GitHub

- Rama `main` protegida; cada integrante trabaja en su rama (`feat/seguridad`, `feat/clientes`, `feat/paquetes`, `feat/envios`, `feat/tracking`, `feat/facturacion`).
- Commits pequeños y descriptivos; se integra con Pull Request revisado por otro integrante.
- No se suben `.env` ni `node_modules` (ver `.gitignore`).
- Cada persona edita solo los archivos de su módulo; los archivos compartidos pertenecen a la Persona 1.

## 8. Despliegue (resumen)

1. Variables de entorno de producción (`JWT_SECRET` fuerte, `DB_*`).
2. `cd frontend && npm run build` genera `dist/`, que se sirve como sitio estático o detrás de un proxy que redirija `/api` al backend.
3. Backend con `node src/server.js` (o PM2) detrás de HTTPS.
4. Respaldos periódicos de la base con `pg_dump`.
