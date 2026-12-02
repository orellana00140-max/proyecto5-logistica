# Guía de la base del sistema (Persona 1)

## 1. Primer arranque (todos)

1. `git pull origin main`
2. Copiar `backend/.env.example` como `backend/.env` y poner su contraseña de PostgreSQL en `DB_PASSWORD`.
   Poner cualquier texto largo en `JWT_SECRET`. El `.env` NO se sube a GitHub.
3. Crear la BD `logistica` en pgAdmin y ejecutar `database/logistica.sql`.
4. Poner contraseñas reales a los usuarios de prueba (una sola vez):
   ```
   cd backend
   node src/scripts/seed-passwords.js
   ```
5. Dos terminales:
   ```
   cd backend  && npm run dev      (API en http://localhost:3000/api/salud)
   cd frontend && npm run dev      (web en http://localhost:5173)
   ```

## 2. Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@logistica.hn | Admin123* |
| Operador | operador@logistica.hn | Operador123* |
| Cliente | cliente@logistica.hn | Cliente123* |

## 3. Reglas de oro

- Cada persona solo edita los archivos de su módulo. NO se edita `routes/index.js`, `router.js`, `rutas.js`, `sidebar.js` ni `app.js`: ya están conectados todos los módulos.
- El backend usa `require / module.exports` (CommonJS). El frontend usa `import / export`.
- Express 5: las funciones `async` de los controllers NO necesitan try/catch; si algo falla el error llega solo al manejador global.
- Consultas SQL siempre parametrizadas (`$1, $2`), nunca concatenar texto.
- Respuesta JSON de toda la API: `{ ok, mensaje, data }`. Errores: `{ ok: false, mensaje, detalles? }`.

## 4. Patrón para crear su módulo en el backend

Ejemplo con `clientes`. Siempre el mismo orden: **model → service → controller → routes**.

**models/cliente.model.js** (solo SQL)
```js
const { query } = require('../config/db');
async function buscarPorId(id) {
  const { rows } = await query('SELECT * FROM clientes WHERE id_cliente = $1', [id]);
  return rows[0] || null;
}
module.exports = { buscarPorId };
```

**services/clientes.service.js** (reglas de negocio)
```js
const clienteModel = require('../models/cliente.model');
const AppError = require('../utils/appError');
async function obtener(id) {
  const c = await clienteModel.buscarPorId(id);
  if (!c) throw new AppError('Cliente no encontrado', 404);
  return c;
}
module.exports = { obtener };
```

**controllers/clientes.controller.js** (recibe la petición y responde)
```js
const service = require('../services/clientes.service');
const { ok } = require('../utils/respuestas');
const { registrar } = require('../utils/bitacora');
async function obtener(req, res) {
  ok(res, await service.obtener(parseInt(req.params.id, 10)));
}
module.exports = { obtener };
```

**routes/clientes.routes.js** (ya existe; descomentar y agregar)
```js
const { param } = require('express-validator');
router.get('/:id',
  verificarToken,
  permitirRoles(ROLES.ADMIN, ROLES.OPERADOR),
  param('id').isInt({ min: 1 }), validar,
  controller.obtener
);
```

### Utilidades listas para usar

| Necesito... | Uso |
|---|---|
| Consulta SQL | `const { query } = require('../config/db')` |
| Transacción (varias tablas) | `const { conTransaccion } = require('../config/db')` y dentro `client.query(...)` |
| Lanzar error con código HTTP | `throw new AppError('mensaje', 404)` |
| Paginar | `obtenerPaginacion(req.query)` y `armarPaginado(filas, total, pagina, limite)` |
| Guardar en bitácora | `await registrar(req, 'Modulo', 'ACCION', 'descripción')` |
| Proteger por rol | `verificarToken, permitirRoles(ROLES.ADMIN, ROLES.OPERADOR)` |
| Validar datos | reglas de `express-validator` + `validar` |
| Quién está logueado | `req.usuario` → `{ id_usuario, id_rol, rol, nombre }` |

## 5. Patrón para el frontend

1. Crear `services/<modulo>.service.js` usando `api` (ya trae el token):
   ```js
   import api from './api.js';
   export const listar = (params) => api.get('/clientes', { params }).then(r => r.data.data);
   ```
2. En `pages/<modulo>/<archivo>.js` exportar `render(contenedor, params)`.
   El ejemplo completo (tabla, búsqueda, paginación, modal, validación) está en `pages/usuarios/usuarios.js`.
3. Todo texto que venga de la API y se pinte con `innerHTML` debe pasar por `escapeHTML()`.
4. Mostrar errores con `mensajeError(err)` (de `services/api.js`).
5. Las rutas y el menú ya están en `src/rutas.js` (qué rol ve qué).

## 6. Endpoints de la base

| Método | Ruta | Acceso |
|---|---|---|
| POST | /api/auth/login | Público |
| GET | /api/auth/perfil | Cualquier usuario |
| PUT | /api/auth/password | Cualquier usuario |
| GET, POST | /api/usuarios | Administrador |
| GET, PUT | /api/usuarios/:id | Administrador |
| PATCH | /api/usuarios/:id/estado | Administrador |
| PATCH | /api/usuarios/:id/password | Administrador |
| GET | /api/roles | Administrador |
| GET | /api/bitacora | Administrador |
