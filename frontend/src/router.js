import { RUTAS, rutaInicio } from './rutas.js';
import { estaAutenticado, obtenerUsuario } from './utils/auth.js';
import { renderNavbar } from './components/navbar.js';
import { renderSidebar } from './components/sidebar.js';

const app = document.querySelector('#app');

function leerHash() {
  const [ruta, qs] = (location.hash.slice(1) || '/').split('?');
  return { ruta, params: Object.fromEntries(new URLSearchParams(qs || '')) };
}

// Devuelve el <main> donde se pinta la página. Con sesión: navbar + menú lateral. Sin sesión: pantalla limpia.
function prepararContenedor(conLayout, rutaActual) {
  if (!conLayout) {
    app.innerHTML = '<div id="contenido"></div>';
    return app.querySelector('#contenido');
  }
  if (!app.querySelector('#sidebar')) {
    app.innerHTML = `
      <div id="navbar"></div>
      <div class="d-flex">
        <aside id="sidebar" class="sidebar p-3"></aside>
        <main id="contenido" class="flex-grow-1 p-4"></main>
      </div>`;
    renderNavbar(app.querySelector('#navbar'));
  }
  renderSidebar(app.querySelector('#sidebar'), rutaActual);
  return app.querySelector('#contenido');
}

export async function navegar() {
  const { ruta, params } = leerHash();
  const usuario = obtenerUsuario();

  if (ruta === '/') {
    location.hash = estaAutenticado() ? rutaInicio(usuario) : '#/login';
    return;
  }

  const def = RUTAS[ruta];

  if (!def) {
    const c = prepararContenedor(estaAutenticado(), ruta);
    c.innerHTML = '<div class="alert alert-warning">Página no encontrada</div>';
    return;
  }
  if (!def.publica && !estaAutenticado()) {
    location.hash = '#/login';
    return;
  }
  if (ruta === '/login' && estaAutenticado()) {
    location.hash = rutaInicio(usuario);
    return;
  }

  const contenedor = prepararContenedor(!def.publica, ruta);

  if (def.roles && !def.roles.includes(usuario.rol)) {
    contenedor.innerHTML = '<div class="alert alert-danger">No tiene permisos para ver esta página</div>';
    return;
  }

  try {
    const modulo = await def.cargar();
    if (typeof modulo.render !== 'function') {
      contenedor.innerHTML = '<div class="alert alert-info">Módulo en construcción</div>';
      return;
    }
    await modulo.render(contenedor, params);
  } catch (err) {
    console.error(err);
    contenedor.innerHTML = '<div class="alert alert-danger">Error al cargar la página</div>';
  }
}

export function iniciarRouter() {
  window.addEventListener('hashchange', navegar);
  navegar();
}
