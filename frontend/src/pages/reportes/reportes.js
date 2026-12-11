// Página: Reportes — Responsable: Persona 6
import * as servicio from '../../services/reportes.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';

let el;

function filtros() {
  const p = {
    desde: el.querySelector('#desde').value || undefined,
    hasta: el.querySelector('#hasta').value || undefined
  };
  const est = el.querySelector('#estado').value;
  if (el.querySelector('#tipo').value === 'envios' && est) p.estado = est;
  const suc = el.querySelector('#sucursal').value;
  if (el.querySelector('#tipo').value === 'envios' && suc) p.sucursal = suc;
  return p;
}

function mostrarError(texto) {
  const a = el.querySelector('#alerta');
  a.textContent = texto;
  a.classList.toggle('d-none', !texto);
}

async function generar() {
  mostrarError('');
  const { desde, hasta } = filtros();
  if (desde && hasta && desde > hasta) return mostrarError('La fecha "desde" no puede ser mayor que "hasta"');

  try {
    const r = await servicio.generar(el.querySelector('#tipo').value, filtros());
    el.querySelector('#resultado').innerHTML = `
      <h5 class="mt-4">${escapeHTML(r.titulo)}</h5>
      <div class="d-flex flex-wrap gap-3 mb-2">
        ${r.resumen.map((x) => `<span class="badge bg-secondary fs-6">${escapeHTML(x.etiqueta)}: ${escapeHTML(x.valor)}</span>`).join('')}
      </div>
      <div class="table-responsive bg-white rounded shadow-sm">
        <table class="table table-striped table-sm mb-0">
          <thead><tr>${r.columnas.map((c) => `<th>${escapeHTML(c.titulo)}</th>`).join('')}</tr></thead>
          <tbody>${r.filas.map((f) => `<tr>${r.columnas.map((c) => `<td>${escapeHTML(f[c.campo])}</td>`).join('')}</tr>`).join('')
            || `<tr><td colspan="${r.columnas.length}" class="text-center text-muted py-3">Sin resultados</td></tr>`}</tbody>
        </table>
      </div>`;
    el.querySelector('#exportar').classList.remove('d-none');
  } catch (err) {
    mostrarError(mensajeError(err));
  }
}

async function exportar(formato) {
  try {
    const tipo = el.querySelector('#tipo').value;
    const blob = await servicio.exportar(tipo, formato, filtros());
    servicio.descargarBlob(blob, `reporte-${tipo}.${formato === 'excel' ? 'xlsx' : 'pdf'}`);
  } catch (err) {
    mostrarError(err.response?.data instanceof Blob ? 'No se pudo exportar el reporte' : mensajeError(err));
  }
}

export async function render(contenedor) {
  el = contenedor;
  el.innerHTML = `
    <h3 class="mb-3">Reportes</h3>
    <div id="alerta" class="alert alert-danger d-none"></div>
    <div class="row g-2 align-items-end">
      <div class="col-md-2"><label class="form-label">Reporte</label>
        <select id="tipo" class="form-select">
          <option value="envios">Envíos</option><option value="ingresos">Ingresos (facturas)</option>
          <option value="sucursales">Envíos por sucursal</option></select></div>
      <div class="col-md-2"><label class="form-label">Desde</label><input type="date" id="desde" class="form-control"></div>
      <div class="col-md-2"><label class="form-label">Hasta</label><input type="date" id="hasta" class="form-control"></div>
      <div class="col-md-2" id="colEstado"><label class="form-label">Estado</label>
        <select id="estado" class="form-select"><option value="">Todos</option></select></div>
      <div class="col-md-2" id="colSucursal"><label class="form-label">Sucursal</label>
        <select id="sucursal" class="form-select"><option value="">Todas</option></select></div>
      <div class="col-md-2"><button id="btnGenerar" class="btn btn-primary w-100">Generar</button></div>
    </div>
    <div id="exportar" class="mt-3 d-none">
      <button class="btn btn-outline-success btn-sm" id="btnExcel">Exportar Excel</button>
      <button class="btn btn-outline-danger btn-sm" id="btnPdf">Exportar PDF</button>
    </div>
    <div id="resultado"></div>`;

  // El filtro por estado solo aplica al reporte de envíos
  const tipoSel = el.querySelector('#tipo');
  tipoSel.onchange = () => ['#colEstado', '#colSucursal']
    .forEach((id) => el.querySelector(id).classList.toggle('d-none', tipoSel.value !== 'envios'));
  el.querySelector('#btnGenerar').onclick = generar;
  el.querySelector('#btnExcel').onclick = () => exportar('excel');
  el.querySelector('#btnPdf').onclick = () => exportar('pdf');

  try {
    const { default: api } = await import('../../services/api.js');
    const { estados, sucursales } = await api.get('/envios/catalogos').then((r) => r.data.data);
    el.querySelector('#sucursal').innerHTML += sucursales
      .map((s) => `<option value="${s.id_sucursal}">${escapeHTML(s.nombre)}</option>`).join('');
    el.querySelector('#estado').innerHTML += estados
      .map((e) => `<option value="${e.id_estado}">${escapeHTML(e.nombre_estado)}</option>`).join('');
  } catch { /* el filtro de estado simplemente queda con "Todos" */ }
}
