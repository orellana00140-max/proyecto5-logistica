import { RUTAS } from '../rutas.js';
import { obtenerUsuario } from '../utils/auth.js';

export function renderSidebar(el, rutaActual) {
  const u = obtenerUsuario();
  const items = Object.entries(RUTAS).filter(([, d]) => d.menu && d.roles.includes(u?.rol));
  el.innerHTML = `
    <ul class="nav flex-column">
      ${items.map(([ruta, d]) => `
        <li class="nav-item">
          <a class="nav-link ${ruta === rutaActual ? 'active fw-bold' : ''}" href="#${ruta}">${d.titulo}</a>
        </li>`).join('')}
    </ul>`;
}
