import * as servicio from '../../services/bitacora.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';

const MODULOS = [
  'Seguridad', 'Usuarios', 'Clientes', 'Sucursales', 'Paquetes',
  'Tarifas', 'Envíos', 'Tracking', 'Facturas', 'Reportes', 'Sistema'
];

let estado = { pagina: 1, modulo: '', desde: '', hasta: '' };
let el;

function formatearFecha(valor) {
  const f = new Date(valor);
  if (Number.isNaN(f.getTime())) return '';
  return f.toLocaleString('es-HN', { dateStyle: 'short', timeStyle: 'medium' });
}

function mostrarError(texto) {
  const a = el.querySelector('#alerta');
  a.textContent = texto; // textContent: seguro contra XSS
  a.classList.remove('d-none');
}

async function cargar() {
  el.querySelector('#alerta').classList.add('d-none');
  try {
    const params = { pagina: estado.pagina, limite: 15 };
    if (estado.modulo) params.modulo = estado.modulo;
    if (estado.desde) params.desde = estado.desde;
    if (estado.hasta) params.hasta = estado.hasta;

    const { items, paginacion } = await servicio.listar(params);

    el.querySelector('#filas').innerHTML = items.map((b) => `
      <tr>
        <td class="text-nowrap">${escapeHTML(formatearFecha(b.fecha_hora))}</td>
        <td>${escapeHTML(b.usuario || 'Sistema')}</td>
        <td><span class="badge bg-secondary">${escapeHTML(b.modulo)}</span></td>
        <td><span class="badge bg-primary">${escapeHTML(b.accion)}</span></td>
        <td>${escapeHTML(b.descripcion || '')}</td>
        <td class="text-nowrap">${escapeHTML(b.ip_origen || '')}</td>
      </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted">Sin registros</td></tr>';

    el.querySelector('#paginacion').innerHTML = `
      <span class="text-muted">Página ${paginacion.pagina} de ${paginacion.totalPaginas} (${paginacion.total} registros)</span>
      <div>
        <button class="btn btn-sm btn-outline-secondary" id="btnPrev" ${paginacion.pagina <= 1 ? 'disabled' : ''}>Anterior</button>
        <button class="btn btn-sm btn-outline-secondary" id="btnNext" ${paginacion.pagina >= paginacion.totalPaginas ? 'disabled' : ''}>Siguiente</button>
      </div>`;
    el.querySelector('#btnPrev').onclick = () => { estado.pagina--; cargar(); };
    el.querySelector('#btnNext').onclick = () => { estado.pagina++; cargar(); };
  } catch (err) {
    mostrarError(mensajeError(err));
  }
}

export function render(contenedor) {
  el = contenedor;
  estado = { pagina: 1, modulo: '', desde: '', hasta: '' };

  el.innerHTML = `
    <h3 class="mb-3">Bitácora de actividades</h3>
    <div id="alerta" class="alert alert-danger d-none"></div>

    <form id="filtros" class="row g-2 align-items-end mb-3">
      <div class="col-12 col-md-3">
        <label class="form-label mb-1">Módulo</label>
        <select id="fModulo" class="form-select">
          <option value="">Todos</option>
          ${MODULOS.map((m) => `<option value="${escapeHTML(m)}">${escapeHTML(m)}</option>`).join('')}
        </select>
      </div>
      <div class="col-6 col-md-3">
        <label class="form-label mb-1">Desde</label>
        <input id="fDesde" type="date" class="form-control">
      </div>
      <div class="col-6 col-md-3">
        <label class="form-label mb-1">Hasta</label>
        <input id="fHasta" type="date" class="form-control">
      </div>
      <div class="col-12 col-md-3 d-flex gap-2">
        <button type="submit" class="btn btn-primary flex-grow-1">Filtrar</button>
        <button type="button" id="btnLimpiar" class="btn btn-outline-secondary">Limpiar</button>
      </div>
    </form>

    <div class="table-responsive bg-white rounded shadow-sm">
      <table class="table table-striped align-middle mb-0">
        <thead>
          <tr><th>Fecha y hora</th><th>Usuario</th><th>Módulo</th><th>Acción</th><th>Descripción</th><th>IP</th></tr>
        </thead>
        <tbody id="filas"></tbody>
      </table>
    </div>
    <div id="paginacion" class="d-flex justify-content-between align-items-center mt-3"></div>`;

  el.querySelector('#filtros').addEventListener('submit', (e) => {
    e.preventDefault();
    const desde = el.querySelector('#fDesde').value;
    const hasta = el.querySelector('#fHasta').value;

    // Validación en frontend
    if (desde && hasta && desde > hasta) {
      return mostrarError('La fecha "Desde" no puede ser posterior a "Hasta"');
    }
    estado = { pagina: 1, modulo: el.querySelector('#fModulo').value, desde, hasta };
    cargar();
  });

  el.querySelector('#btnLimpiar').addEventListener('click', () => {
    el.querySelector('#filtros').reset();
    estado = { pagina: 1, modulo: '', desde: '', hasta: '' };
    cargar();
  });

  cargar();
}
