import * as servicio from '../../services/tracking.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';
import { tieneRol, ROLES } from '../../utils/auth.js';

let el;
let codigoActual = '';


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


function obtenerCodigo(params) {
  if (params?.codigo) return params.codigo.trim();
  const partes = location.hash.split('?');
  if (partes.length < 2) return '';
  const query = new URLSearchParams(partes[1]);
  return (query.get('codigo') || '').trim();
}

function formatearFecha(fecha) {
  if (!fecha) return 'No definida';
  return new Date(fecha).toLocaleDateString('es-HN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function formatearFechaHora(fecha) {
  if (!fecha) return '';
  return new Date(fecha).toLocaleString('es-HN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}


function renderPasos(estados, ordenActual) {
  return `
    <div class="row g-2 text-center mb-4">
      ${estados
        .map((est) => {
          const completado = est.orden_secuencia < ordenActual;
          const actual = est.orden_secuencia === ordenActual;
          let clase = 'bg-light text-muted border';
          if (completado) clase = 'bg-success-subtle text-success border border-success';
          if (actual) clase = 'bg-primary text-white fw-semibold shadow-sm';

          return `
            <div class="col">
              <div class="p-2 rounded small ${clase}">
                <div>Paso ${escapeHTML(est.orden_secuencia)}</div>
                <div>${escapeHTML(est.nombre_estado)}</div>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}


function renderHistorial(historial) {
  if (!historial || historial.length === 0) {
    return '<p class="text-muted mb-0">No hay registros en el historial de este envio.</p>';
  }

  return `
    <div class="list-group list-group-flush">
      ${historial
        .map(
          (item) => `
          <div class="list-group-item px-0 py-3">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
              <span class="badge bg-primary">
                Paso ${escapeHTML(item.orden_secuencia)}: ${escapeHTML(item.nombre_estado)}
              </span>
              <small class="text-muted">${escapeHTML(formatearFechaHora(item.fecha_evento))}</small>
            </div>
            <div class="small text-muted mb-1">
              ${item.nombre_sucursal ? `<strong>Sucursal:</strong> ${escapeHTML(item.nombre_sucursal)} &nbsp;|&nbsp; ` : ''}
              <strong>Responsable:</strong> ${escapeHTML(item.responsable || 'Sistema')}
            </div>
            ${
              item.observacion
                ? `<div class="mt-1">${escapeHTML(item.observacion)}</div>`
                : ''
            }
          </div>
        `
        )
        .join('')}
    </div>
  `;
}


function renderPanelActualizacion(envio, siguienteEstado) {
  if (!tieneRol(ROLES.ADMIN, ROLES.OPERADOR)) {
    return '';
  }

  if (!siguienteEstado) {
    return `
      <div class="alert alert-success mb-4">
        Este envio ya alcanzo su estado final (<strong>${escapeHTML(envio.estado_actual)}</strong>). No requiere mas actualizaciones.
      </div>
    `;
  }

  return `
    <div class="card shadow-sm border-0 mb-4">
      <div class="card-header bg-white fw-semibold">
        Actualizar estado del envio
      </div>
      <div class="card-body">
        <form id="formActualizarEstado" novalidate>
          <div class="mb-3">
            <label class="form-label">Siguiente estado permitido (secuencia estricta)</label>
            <input
              type="text"
              class="form-control"
              value="Paso ${escapeHTML(siguienteEstado.orden_secuencia)} - ${escapeHTML(siguienteEstado.nombre_estado)}"
              disabled
            >
          </div>
          <div class="mb-3">
            <label for="observacion" class="form-label">Observacion (opcional)</label>
            <textarea
              id="observacion"
              name="observacion"
              class="form-control"
              rows="2"
              maxlength="500"
              placeholder="Ej: Paquete recibido en bodega central, listo para reparto..."
            ></textarea>
          </div>
          <button id="btnGuardarEstado" type="submit" class="btn btn-primary">
            Avanzar a "${escapeHTML(siguienteEstado.nombre_estado)}"
          </button>
        </form>
      </div>
    </div>
  `;
}


async function cargarDetalle() {
  const cont = el.querySelector('#contenidoDetalle');
  cont.innerHTML = '<div class="text-muted">Cargando detalle del envio...</div>';

  try {
    const datos = await servicio.consultarPorCodigo(codigoActual);
    const { envio, historial, siguiente_estado, estados } = datos;
    const badgeColor = !siguiente_estado ? 'bg-success' : 'bg-primary';

    cont.innerHTML = `
      <div class="card shadow-sm border-0 mb-4">
        <div class="card-body">
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <div>
              <span class="text-muted small d-block">Codigo de seguimiento</span>
              <h4 class="mb-0">${escapeHTML(envio.codigo_tracking)}</h4>
            </div>
            <span class="badge ${badgeColor} fs-6">
              ${escapeHTML(envio.estado_actual)}
            </span>
          </div>

          ${renderPasos(estados, envio.estado_orden)}

          <div class="row g-3">
            <div class="col-md-4">
              <div class="p-3 bg-light rounded h-100">
                <div class="text-muted small">Remitente</div>
                <div class="fw-semibold">${escapeHTML(envio.remitente)}</div>
                <div class="text-muted small mt-2">Origen</div>
                <div>${escapeHTML(envio.sucursal_origen)} (${escapeHTML(envio.ciudad_origen)})</div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-light rounded h-100">
                <div class="text-muted small">Destinatario</div>
                <div class="fw-semibold">${escapeHTML(envio.destinatario)}</div>
                <div class="text-muted small mt-2">Destino</div>
                <div>${escapeHTML(envio.sucursal_destino)} (${escapeHTML(envio.ciudad_destino)})</div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-light rounded h-100">
                <div class="text-muted small">Paquete</div>
                <div class="fw-semibold">${escapeHTML(envio.paquete_descripcion)}</div>
                <div class="text-muted small mt-2">Peso y entrega estimada</div>
                <div>${escapeHTML(envio.peso_kg)} kg &nbsp;|&nbsp; ${escapeHTML(formatearFecha(envio.fecha_estimada_entrega))}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      ${renderPanelActualizacion(envio, siguiente_estado)}

      <div class="card shadow-sm border-0">
        <div class="card-header bg-white fw-semibold">
          Linea de tiempo de trazabilidad
        </div>
        <div class="card-body">
          ${renderHistorial(historial)}
        </div>
      </div>
    `;

    
    const form = cont.querySelector('#formActualizarEstado');
    if (form && siguiente_estado) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        ocultarAlerta();

        const btn = cont.querySelector('#btnGuardarEstado');
        const observacion = cont.querySelector('#observacion').value.trim();

        btn.disabled = true;
        btn.textContent = 'Actualizando...';

        try {
          await servicio.actualizarEstado({
            id_envio: envio.id_envio,
            id_estado: siguiente_estado.id_estado,
            observacion: observacion || null
          });
          alerta('success', `Estado actualizado correctamente a "${siguiente_estado.nombre_estado}".`);
          await cargarDetalle();
        } catch (err) {
          alerta('danger', mensajeError(err));
          btn.disabled = false;
          btn.textContent = `Avanzar a "${siguiente_estado.nombre_estado}"`;
        }
      });
    }
  } catch (err) {
    cont.innerHTML = '';
    alerta('danger', mensajeError(err));
  }
}

export function render(contenedor, params) {
  el = contenedor;
  codigoActual = obtenerCodigo(params);

  el.innerHTML = `
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
      <h3 class="mb-0">Detalle de rastreo</h3>
      <button id="btnVolver" class="btn btn-outline-secondary btn-sm">
        Volver a consulta
      </button>
    </div>
    <div id="alerta" class="alert d-none"></div>
    <div id="contenidoDetalle"></div>
  `;

  el.querySelector('#btnVolver').onclick = () => {
    location.hash = '#/tracking';
  };

  if (!codigoActual) {
    alerta('warning', 'No se especifico ningun codigo de tracking. Regrese a la pantalla de consulta.');
    return;
  }

  cargarDetalle();
}