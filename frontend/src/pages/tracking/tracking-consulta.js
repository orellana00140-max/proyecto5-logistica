import * as servicio from '../../services/tracking.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';

let el;


function alerta(tipo, texto) {
  const a = el.querySelector('#alerta');
  a.className = `alert alert-${tipo}`;
  a.textContent = texto;
}

function ocultarAlerta() {
  const a = el.querySelector('#alerta');
  a.className = 'alert d-none';
  a.textContent = '';
}


function formatearFecha(fecha) {
  if (!fecha) return 'No definida';
  return new Date(fecha).toLocaleDateString('es-HN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}


function mostrarResumen(datos) {
  const { envio, estados } = datos;
  const totalEstados = estados?.length || 5;
  const porcentaje = Math.round((envio.estado_orden / totalEstados) * 100);
  const badgeColor = envio.estado_orden === totalEstados ? 'bg-success' : 'bg-primary';

  const cont = el.querySelector('#resultado');
  cont.classList.remove('d-none');
  cont.innerHTML = `
    <div class="card shadow-sm border-0">
      <div class="card-body">
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <div>
            <span class="text-muted small d-block">Codigo de seguimiento</span>
            <h4 class="mb-0">${escapeHTML(envio.codigo_tracking)}</h4>
          </div>
          <span class="badge ${badgeColor} fs-6">
            Paso ${escapeHTML(envio.estado_orden)}/${escapeHTML(totalEstados)}: ${escapeHTML(envio.estado_actual)}
          </span>
        </div>

        <div class="progress mb-4" style="height: 10px;">
          <div
            class="progress-bar ${badgeColor}"
            role="progressbar"
            style="width: ${porcentaje}%"
            aria-valuenow="${porcentaje}"
            aria-valuemin="0"
            aria-valuemax="100"
          ></div>
        </div>

        <div class="row g-3 mb-4">
          <div class="col-md-6">
            <div class="p-3 bg-light rounded">
              <div class="text-muted small">Remitente</div>
              <div class="fw-semibold">${escapeHTML(envio.remitente)}</div>
              <div class="text-muted small mt-2">Origen</div>
              <div>${escapeHTML(envio.sucursal_origen)} (${escapeHTML(envio.ciudad_origen)})</div>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-3 bg-light rounded">
              <div class="text-muted small">Destinatario</div>
              <div class="fw-semibold">${escapeHTML(envio.destinatario)}</div>
              <div class="text-muted small mt-2">Destino</div>
              <div>${escapeHTML(envio.sucursal_destino)} (${escapeHTML(envio.ciudad_destino)})</div>
            </div>
          </div>
        </div>

        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 border-top pt-3">
          <div class="text-muted small">
            <strong>Entrega estimada:</strong> ${escapeHTML(formatearFecha(envio.fecha_estimada_entrega))}
            &nbsp;|&nbsp;
            <strong>Paquete:</strong> ${escapeHTML(envio.paquete_descripcion)} (${escapeHTML(envio.peso_kg)} kg)
          </div>
          <button id="btnVerDetalle" class="btn btn-primary">
            Ver detalle y linea de tiempo
          </button>
        </div>
      </div>
    </div>
  `;

  
  cont.querySelector('#btnVerDetalle').onclick = () => {
    location.hash = `#/tracking/detalle?codigo=${encodeURIComponent(envio.codigo_tracking)}`;
  };
}


async function buscarEnvio(e) {
  e.preventDefault();
  ocultarAlerta();

  const input = el.querySelector('#codigoTracking');
  const btn = el.querySelector('#btnBuscar');
  const resultado = el.querySelector('#resultado');
  const codigo = input.value.trim();

  if (!codigo) {
    alerta('warning', 'Ingrese un codigo de tracking para realizar la consulta.');
    return;
  }

  resultado.classList.add('d-none');
  btn.disabled = true;
  btn.textContent = 'Buscando...';

  try {
    const datos = await servicio.consultarPorCodigo(codigo);
    mostrarResumen(datos);
  } catch (err) {
    alerta('danger', mensajeError(err));
  } finally {
    btn.disabled = false;
    btn.textContent = 'Buscar';
  }
}

export function render(contenedor) {
  el = contenedor;

  el.innerHTML = `
    <div class="mb-4">
      <h3 class="mb-1">Rastreo de envios</h3>
      <p class="text-muted mb-0">Consulte el estado actual y la trazabilidad de un paquete por su codigo de tracking.</p>
    </div>

    <div class="card shadow-sm border-0 mb-4">
      <div class="card-body">
        <form id="formConsulta" class="row g-2 align-items-center" novalidate>
          <div class="col-md-9">
            <input
              id="codigoTracking"
              type="text"
              class="form-control form-control-lg"
              placeholder="Ej: TRK-2026-00001"
              maxlength="30"
              autocomplete="off"
            >
          </div>
          <div class="col-md-3 d-grid">
            <button id="btnBuscar" type="submit" class="btn btn-primary btn-lg">
              Buscar
            </button>
          </div>
        </form>
      </div>
    </div>

    <div id="alerta" class="alert d-none"></div>
    <div id="resultado" class="d-none"></div>
  `;

  el.querySelector('#formConsulta').addEventListener('submit', buscarEnvio);
}