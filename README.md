# Proyecto 5 — Sistema de Gestión Logística y Paquetería

Sistema web para registrar clientes, paquetes y envíos, dar seguimiento (tracking) por estados, facturar y consultar dashboard y reportes.

**Stack:** Node.js + Express 5 + PostgreSQL (backend) · Vite + JavaScript + Bootstrap (frontend).

## Inicio rápido

```bash
# 1. Base de datos: crear la BD "logistica" y ejecutar database/logistica.sql

# 2. Backend
cd backend
npm install
copy .env.example .env        # editar DB_PASSWORD y JWT_SECRET
node src/scripts/seed-passwords.js
npm run dev                   # http://localhost:3000/api/salud

# 3. Frontend (otra terminal)
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

## Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@logistica.hn | Admin123* |
| Operador | operador@logistica.hn | Operador123* |
| Cliente | cliente@logistica.hn | Cliente123* |

## Módulos

Seguridad y usuarios · Clientes y sucursales · Paquetes y tarifas · Envíos · Tracking · Facturación, dashboard y reportes.

## Documentación

- [Manual técnico](docs/manuales/manual-tecnico.md)
- [Manual de usuario](docs/manuales/manual-usuario.md)
- [Guía de la base del sistema](docs/manuales/guia-base.md)
- [Análisis de requerimientos](docs/analisis-requerimientos.md)
- [Diagrama de arquitectura](docs/diagramas/arquitectura.md) y diagrama entidad-relación (`docs/diagramas/`)
- [Colección de Postman](docs/api/Proyecto5-Logistica.postman_collection.json) — importar en Postman, ejecutar *Auth > Login Administrador* y probar.

## Equipo y ramas

| Persona | Módulo | Rama |
|---|---|---|
| 1 | Seguridad y base | `feat/seguridad` |
| 2 | Clientes y sucursales | `feat/clientes` |
| 3 | Paquetes y tarifas | `feat/paquetes` |
| 4 | Envíos | `feat/envios` |
| 5 | Tracking | `feat/tracking` |
| 6 | Facturación, dashboard y reportes | `feat/facturacion` |
