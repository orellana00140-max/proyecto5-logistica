// Página: Detalle de rastreo — Responsable: Persona 5
// El router ya la carga en la ruta correspondiente (ver src/rutas.js). Solo hay que exportar render().
// Patrón completo de ejemplo: pages/usuarios/usuarios.js
import { escapeHTML } from '../../utils/escapeHTML.js';
// import * as servicio from '../../services/<modulo>.service.js';
// import { mensajeError } from '../../services/api.js';

export function render(contenedor, params) {
  contenedor.innerHTML = `
    <h3>${escapeHTML('Detalle de rastreo')}</h3>
    <p class="text-muted">En construcción</p>`;
}
