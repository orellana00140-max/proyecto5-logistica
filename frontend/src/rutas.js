import { ROLES } from './utils/auth.js';

const { ADMIN, OPERADOR, CLIENTE } = ROLES;
const STAFF = [ADMIN, OPERADOR];
const TODOS = [ADMIN, OPERADOR, CLIENTE];

// Tabla de rutas de TODO el sistema. Nadie necesita editar router.js ni sidebar.js:
// cada persona trabaja dentro de su archivo de pages/<modulo>/ que exporta render(contenedor, params).
// menu: true  -> aparece en el menú lateral (si el rol tiene acceso)
export const RUTAS = {
  '/login':             { cargar: () => import('./pages/auth/login.js'), publica: true },
  '/dashboard':         { cargar: () => import('./pages/dashboard/dashboard.js'), roles: STAFF, titulo: 'Dashboard', menu: true },
  '/envios':            { cargar: () => import('./pages/envios/envios-lista.js'), roles: STAFF, titulo: 'Envíos', menu: true },
  '/envios/nuevo':      { cargar: () => import('./pages/envios/envio-nuevo.js'), roles: STAFF },
  '/tracking':          { cargar: () => import('./pages/tracking/tracking-consulta.js'), roles: TODOS, titulo: 'Rastreo', menu: true },
  '/tracking/detalle':  { cargar: () => import('./pages/tracking/tracking-detalle.js'), roles: TODOS },
  '/clientes':          { cargar: () => import('./pages/clientes/clientes.js'), roles: STAFF, titulo: 'Clientes', menu: true },
  '/paquetes':          { cargar: () => import('./pages/paquetes/paquetes.js'), roles: STAFF, titulo: 'Paquetes', menu: true },
  '/facturas':          { cargar: () => import('./pages/facturas/facturas.js'), roles: STAFF, titulo: 'Facturas', menu: true },
  '/sucursales':        { cargar: () => import('./pages/sucursales/sucursales.js'), roles: STAFF, titulo: 'Sucursales', menu: true },
  '/tarifas':           { cargar: () => import('./pages/tarifas/tarifas.js'), roles: STAFF, titulo: 'Tarifas', menu: true },
  '/reportes':          { cargar: () => import('./pages/reportes/reportes.js'), roles: STAFF, titulo: 'Reportes', menu: true },
  '/usuarios':          { cargar: () => import('./pages/usuarios/usuarios.js'), roles: [ADMIN], titulo: 'Usuarios', menu: true },
  '/bitacora':          { cargar: () => import('./pages/bitacora/bitacora.js'), roles: [ADMIN], titulo: 'Bitácora', menu: true }
};

export const rutaInicio = (usuario) => (usuario?.rol === CLIENTE ? '#/tracking' : '#/dashboard');
