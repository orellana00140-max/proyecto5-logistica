// Página: Lista de envíos — Responsable: Persona 4
import * as servicio from '../../services/envios.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';

const CLASES = ['registrado', 'recibido', 'transito', 'distribucion', 'entregado'];

let estado;
let el;

function error(texto) {
  const a = el.querySelector('#alerta');
  a.className = 'alert alert-danger';
  a.textContent = texto;
}

async function cargar() {
  try {
    const { items, paginacion } = await servicio.listar({ ...estado, limite: 10 });

    el.querySelector('#filas').innerHTML = items.map((e) => `
      <tr>
        <td class="fw-semibold text-nowrap">${escapeHTML(e.codigo_tracking)}</td>
        <td>${escapeHTML(e.remitente)}</td>
        <td>${escapeHTML(e.destinatario)}</td>
        <td>${escapeHTML(e.sucursal_origen)} → ${escapeHTML(e.sucursal_destino)}</td>
        <td class="text-nowrap">L. ${Number(e.costo_envio).toFixed(2)}</td>
        <td><span class="estado estado-${CLASES[e.estado_orden - 1]}">${escapeHTML(e.estado)}</span></td>
        <td class="text-nowrap">${escapeHTML(e.fecha_estimada_entrega || '—')}</td>
        <td class="text-end">
          <a class="btn btn-sm btn-outline-primary"
             href="#/tracking/detalle?codigo=${encodeURIComponent(e.codigo_tracking)}">Rastrear</a>
        </td>
      </tr>`).join('') || '<tr><td colspan="8" class="text-center text-muted">Sin resultados</td></tr>';

    el.querySelector('#paginacion').innerHTML = `
      <span class="text-muted">Página ${paginacion.pagina} de ${paginacion.totalPaginas} (${paginacion.total} envíos)</span>
      <div>
        <button class="btn btn-sm btn-outline-secondary" id="btnPrev" ${paginacion.pagina <= 1 ? 'disabled' : ''}>Anterior</button>
        <button class="btn btn-sm btn-outline-secondary" id="btnNext" ${paginacion.pagina >= paginacion.totalPaginas ? 'disabled' : ''}>Siguiente</button>
      </div>`;
    el.querySelector('#btnPrev').onclick = () => { estado.pagina--; cargar(); };
    el.querySelector('#btnNext').onclick = () => { estado.pagina++; cargar(); };
  } catch (err) {
    error(mensajeError(err));
  }
}

export async function render(contenedor) {
  el = contenedor;
  estado = { pagina: 1, busqueda: '', estado: '' };

  el.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Envíos</h3>
      <a href="#/envios/nuevo" class="btn btn-primary">Nuevo envío</a>
    </div>
    <div id="alerta" class="alert d-none"></div>
    <div class="d-flex flex-wrap gap-2 mb-3">
      <div class="input-group" style="max-width:420px">
        <input id="busqueda" class="form-control" placeholder="Código, remitente o destinatario">
        <button id="btnBuscar" class="btn btn-outline-secondary">Buscar</button>
      </div>
      <select id="filtroEstado" class="form-select" style="max-width:240px">
        <option value="">Todos los estados</option>
      </select>
    </div>
    <div class="table-responsive bg-white rounded shadow-sm">
      <table class="table table-striped align-middle mb-0">
        <thead><tr><th>Código</th><th>Remitente</th><th>Destinatario</th><th>Ruta</th><th>Costo</th><th>Estado</th><th>Entrega estimada</th><th></th></tr></thead>
        <tbody id="filas"></tbody>
      </table>
    </div>
    <div id="paginacion" class="d-flex justify-content-between align-items-center mt-3"></div>`;

  const buscar = () => {
    estado.busqueda = el.querySelector('#busqueda').value.trim();
    estado.estado = el.querySelector('#filtroEstado').value;
    estado.pagina = 1;
    cargar();
  };
  el.querySelector('#btnBuscar').onclick = buscar;
  el.querySelector('#filtroEstado').onchange = buscar;
  el.querySelector('#busqueda').addEventListener('keydown', (e) => { if (e.key === 'Enter') buscar(); });

  cargar();

  try {
    const { estados } = await servicio.catalogos();
    el.querySelector('#filtroEstado').insertAdjacentHTML('beforeend',
      estados.map((s) => `<option value="${s.id_estado}">${escapeHTML(s.nombre_estado)}</option>`).join(''));
  } catch (err) {
    error(mensajeError(err));
  }
}
