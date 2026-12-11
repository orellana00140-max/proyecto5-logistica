// Página: Facturas — Responsable: Persona 6
import { crearModal } from '../../components/modal.js';
import { renderTabla } from '../../components/tabla.js';
import { renderPaginacion } from '../../components/paginacion.js';
import * as servicio from '../../services/facturas.service.js';
import { descargarBlob } from '../../services/reportes.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';
import { tieneRol, ROLES } from '../../utils/auth.js';

const estado = { pagina: 1, busqueda: '', estado_pago: '' };
let el;
let modal;
let pendientes = [];

const L = (n) => `L. ${Number(n).toFixed(2)}`;
const CLASE_PAGO = { Pagada: 'bg-success', Pendiente: 'bg-warning text-dark', Anulada: 'bg-danger' };
const badge = (e) => `<span class="badge ${CLASE_PAGO[e] || 'bg-secondary'}">${escapeHTML(e)}</span>`;

function alerta(tipo, texto) {
  const a = el.querySelector('#alerta');
  a.className = `alert alert-${tipo}`;
  a.textContent = texto;
  setTimeout(() => a.classList.add('d-none'), 4000);
}

async function cargar() {
  try {
    const { items, paginacion } = await servicio.listar({
      pagina: estado.pagina, limite: 10,
      busqueda: estado.busqueda || undefined,
      estado_pago: estado.estado_pago || undefined
    });

    const acciones = [
      { accion: 'ver', texto: 'Ver', clase: 'btn-outline-primary' },
      { accion: 'pdf', texto: 'PDF', clase: 'btn-outline-secondary' },
      { accion: 'pagar', texto: 'Marcar pagada', clase: 'btn-outline-success', visible: (f) => f.estado_pago === 'Pendiente' },
      {
        accion: 'anular', texto: 'Anular', clase: 'btn-outline-danger',
        visible: (f) => tieneRol(ROLES.ADMIN) && f.estado_pago !== 'Anulada'
      }
    ];

    renderTabla(el.querySelector('#tabla'), {
      idCampo: 'id_factura',
      filas: items,
      acciones,
      mensajeVacio: 'Sin facturas',
      columnas: [
        { titulo: 'N.º factura', campo: 'numero_factura' },
        { titulo: 'Envío', campo: 'codigo_tracking' },
        { titulo: 'Cliente', campo: 'cliente' },
        { titulo: 'Total', render: (f) => L(f.total), clase: 'text-end' },
        { titulo: 'Pago', campo: 'metodo_pago' },
        { titulo: 'Estado', render: (f) => badge(f.estado_pago) },
        { titulo: 'Fecha', render: (f) => escapeHTML(new Date(f.fecha_emision).toLocaleDateString('es-HN')) }
      ],
      onAccion: (accion, f) => ({ ver, pdf, pagar, anular }[accion])(f)
    });

    renderPaginacion(el.querySelector('#paginacion'), paginacion, {
      etiqueta: 'facturas',
      onCambiar: (p) => { estado.pagina = p; cargar(); }
    });
  } catch (err) {
    alerta('danger', mensajeError(err));
  }
}

function ver(f) {
  el.querySelector('#detalle').innerHTML = `
    <dl class="row mb-0">
      <dt class="col-5">N.º factura</dt><dd class="col-7">${escapeHTML(f.numero_factura)}</dd>
      <dt class="col-5">Envío</dt><dd class="col-7">${escapeHTML(f.codigo_tracking)}</dd>
      <dt class="col-5">Cliente</dt><dd class="col-7">${escapeHTML(f.cliente)}</dd>
      <dt class="col-5">Documento</dt><dd class="col-7">${escapeHTML(f.numero_documento)}</dd>
      <dt class="col-5">Método de pago</dt><dd class="col-7">${escapeHTML(f.metodo_pago)}</dd>
      <dt class="col-5">Estado</dt><dd class="col-7">${badge(f.estado_pago)}</dd>
      <dt class="col-5">Emisión</dt><dd class="col-7">${escapeHTML(new Date(f.fecha_emision).toLocaleString('es-HN'))}</dd>
      <dt class="col-5">Subtotal</dt><dd class="col-7">${L(f.subtotal)}</dd>
      <dt class="col-5">ISV (15 %)</dt><dd class="col-7">${L(f.impuesto)}</dd>
      <dt class="col-5">Total</dt><dd class="col-7 fw-bold">${L(f.total)}</dd>
    </dl>`;
  crearModal(el.querySelector('#modalDetalle')).show();
}

async function pdf(f) {
  try {
    descargarBlob(await servicio.descargarPdf(f.id_factura), `${f.numero_factura}.pdf`);
  } catch (err) {
    alerta('danger', mensajeError(err));
  }
}

async function cambiar(f, nuevo, pregunta) {
  if (!confirm(pregunta)) return;
  try {
    const r = await servicio.cambiarEstado(f.id_factura, nuevo);
    alerta('success', r.mensaje);
    cargar();
  } catch (err) {
    alerta('danger', mensajeError(err));
  }
}

const pagar = (f) => cambiar(f, 'Pagada', `¿Marcar la factura ${f.numero_factura} como pagada?`);
const anular = (f) => cambiar(f, 'Anulada', `¿Anular la factura ${f.numero_factura}? Esta acción no se puede deshacer.`);

async function abrirNueva() {
  try {
    pendientes = await servicio.pendientes();
  } catch (err) {
    return alerta('danger', mensajeError(err));
  }
  if (!pendientes.length) return alerta('info', 'No hay envíos pendientes de facturar');

  el.querySelector('#fEnvio').innerHTML = pendientes.map((e) =>
    `<option value="${e.id_envio}">${escapeHTML(e.codigo_tracking)} — L. ${Number(e.costo_envio).toFixed(2)}</option>`).join('');
  el.querySelector('#errorForm').classList.add('d-none');
  actualizarClientes();
  crearModal(el.querySelector('#modalNueva')).show();
}

// El cliente a facturar es el remitente o el destinatario del envío elegido
function actualizarClientes() {
  const e = pendientes.find((x) => String(x.id_envio) === el.querySelector('#fEnvio').value);
  if (!e) return;
  el.querySelector('#fCliente').innerHTML = `
    <option value="${e.id_remitente}">Remitente: ${escapeHTML(e.remitente)}</option>
    <option value="${e.id_destinatario}">Destinatario: ${escapeHTML(e.destinatario)}</option>`;
  const sub = Number(e.costo_envio);
  el.querySelector('#fResumen').textContent =
    `Subtotal ${L(sub)} + ISV 15 % ${L(sub * 0.15)} = Total ${L(sub * 1.15)}`;
}

async function guardar() {
  const err = el.querySelector('#errorForm');
  err.classList.add('d-none');
  try {
    const r = await servicio.crear({
      id_envio: Number(el.querySelector('#fEnvio').value),
      id_cliente_facturar: Number(el.querySelector('#fCliente').value),
      metodo_pago: el.querySelector('#fMetodo').value,
      estado_pago: el.querySelector('#fEstadoPago').value
    });
    crearModal(el.querySelector('#modalNueva')).hide();
    alerta('success', r.mensaje);
    estado.pagina = 1;
    cargar();
  } catch (e) {
    err.textContent = mensajeError(e);
    err.classList.remove('d-none');
  }
}

export function render(contenedor) {
  el = contenedor;
  estado.pagina = 1;
  el.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Facturas</h3>
      <button class="btn btn-primary" id="btnNueva">Nueva factura</button>
    </div>
    <div id="alerta" class="alert d-none"></div>
    <div class="row g-2 mb-3">
      <div class="col-md-6"><input id="busqueda" class="form-control" placeholder="Buscar por factura, envío o cliente"></div>
      <div class="col-md-3">
        <select id="filtroEstado" class="form-select">
          <option value="">Todos los estados</option>
          <option>Pendiente</option><option>Pagada</option><option>Anulada</option>
        </select>
      </div>
    </div>
    <div id="tabla"></div>
    <div id="paginacion"></div>

    <div class="modal fade" id="modalNueva" tabindex="-1"><div class="modal-dialog"><div class="modal-content">
      <div class="modal-header"><h5 class="modal-title">Nueva factura</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body">
        <div id="errorForm" class="alert alert-danger d-none"></div>
        <div class="mb-3"><label class="form-label">Envío</label><select id="fEnvio" class="form-select"></select></div>
        <div class="mb-3"><label class="form-label">Facturar a</label><select id="fCliente" class="form-select"></select></div>
        <div class="row">
          <div class="col-6 mb-3"><label class="form-label">Método de pago</label>
            <select id="fMetodo" class="form-select"><option>Efectivo</option><option>Tarjeta</option><option>Transferencia</option></select></div>
          <div class="col-6 mb-3"><label class="form-label">Estado del pago</label>
            <select id="fEstadoPago" class="form-select"><option>Pagada</option><option>Pendiente</option></select></div>
        </div>
        <p class="text-muted mb-0" id="fResumen"></p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
        <button class="btn btn-primary" id="btnGuardar">Emitir factura</button>
      </div>
    </div></div></div>

    <div class="modal fade" id="modalDetalle" tabindex="-1"><div class="modal-dialog"><div class="modal-content">
      <div class="modal-header"><h5 class="modal-title">Detalle de factura</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body" id="detalle"></div>
    </div></div></div>`;

  el.querySelector('#btnNueva').onclick = abrirNueva;
  el.querySelector('#fEnvio').onchange = actualizarClientes;
  el.querySelector('#btnGuardar').onclick = guardar;
  el.querySelector('#filtroEstado').onchange = (e) => { estado.estado_pago = e.target.value; estado.pagina = 1; cargar(); };
  let t;
  el.querySelector('#busqueda').oninput = (e) => {
    clearTimeout(t);
    t = setTimeout(() => { estado.busqueda = e.target.value.trim(); estado.pagina = 1; cargar(); }, 300);
  };
  cargar();
}
