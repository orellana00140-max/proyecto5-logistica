import { obtenerUsuario, cerrarSesion } from '../utils/auth.js';
import { escapeHTML } from '../utils/escapeHTML.js';

export function renderNavbar(el) {
  const u = obtenerUsuario();
  el.innerHTML = `
    <nav class="navbar navbar-dark bg-dark px-3">
      <span class="navbar-brand mb-0 h1">Logística y Paquetería</span>
      <div class="d-flex align-items-center gap-3 text-white">
        <span>${escapeHTML(u?.nombre_completo)} <span class="badge bg-info text-dark">${escapeHTML(u?.rol)}</span></span>
        <button id="btnSalir" class="btn btn-outline-light btn-sm">Salir</button>
      </div>
    </nav>`;
  el.querySelector('#btnSalir').addEventListener('click', () => {
    cerrarSesion();
    location.hash = '#/login';
  });
}
