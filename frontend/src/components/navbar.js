import { obtenerUsuario, cerrarSesion } from '../utils/auth.js';
import { escapeHTML } from '../utils/escapeHTML.js';

export function renderNavbar(el) {
  const u = obtenerUsuario();
  el.innerHTML = `
    <nav class="navbar barra-superior px-3">
      <span class="navbar-brand mb-0 fw-bold text-white">Logística y Paquetería</span>
      <div class="d-flex align-items-center gap-3 text-white">
        <span class="d-none d-sm-inline">${escapeHTML(u?.nombre_completo)}</span>
        <span class="badge rol-badge">${escapeHTML(u?.rol)}</span>
        <button id="btnSalir" class="btn btn-outline-light btn-sm">Salir</button>
      </div>
    </nav>`;
  el.querySelector('#btnSalir').addEventListener('click', () => {
    cerrarSesion();
    location.hash = '#/login';
  });
}
