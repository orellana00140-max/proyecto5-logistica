// Página: Nuevo envío — Responsable: Persona 4
import * as servicio from '../../services/envios.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';

const opciones = (lista, id, texto) =>
  '<option value="">Seleccione...</option>' +
  lista.map((x) => `<option value="${x[id]}">${escapeHTML(texto(x))}</option>`).join('');

const selector = (nombre, etiqueta, html) => `
  <div class="col-md-6 mb-3">
    <label class="form-label">${etiqueta}</label>
    <select name="${nombre}" class="form-select" required>${html}</select>
  </div>`;

// Solo es una vista previa: el costo real lo calcula el servidor
function estimarCosto(paquete, tarifas) {
  const peso = Number(paquete.peso_kg);
  const t = [...tarifas].reverse().find((x) => peso >= Number(x.peso_min_kg) && peso <= Number(x.peso_max_kg));
  if (!t) return `No hay una tarifa activa para ${peso} kg`;
  const extra = Math.max(peso - Math.floor(Number(t.peso_min_kg)), 0);
  const costo = Number(t.precio_base) + extra * Number(t.precio_kg_extra);
  return `${t.nombre_tarifa}: L. ${costo.toFixed(2)}`;
}

export async function render(contenedor) {
  let datos;
  try {
    datos = await servicio.catalogos();
  } catch (err) {
    contenedor.innerHTML = `<div class="alert alert-danger">${escapeHTML(mensajeError(err))}</div>`;
    return;
  }

  const { clientes, sucursales, paquetes, tarifas } = datos;
  const cliente = opciones(clientes, 'id_cliente', (c) => `${c.nombre_completo} (${c.numero_documento})`);
  const sucursal = opciones(sucursales, 'id_sucursal', (s) => `${s.nombre} - ${s.ciudad}`);
  const paquete = opciones(paquetes, 'id_paquete', (p) => `#${p.id_paquete} ${p.descripcion} (${p.peso_kg} kg)`);

  contenedor.innerHTML = `
    <h3 class="mb-3">Nuevo envío</h3>
    <div id="alerta" class="alert d-none"></div>
    ${paquetes.length ? '' : '<div class="alert alert-warning">No hay paquetes disponibles. <a href="#/paquetes">Registre uno primero</a>.</div>'}
    <form id="formEnvio" class="card p-4" style="max-width:900px" novalidate>
      <div class="row">
        ${selector('id_remitente', 'Remitente', cliente)}
        ${selector('id_destinatario', 'Destinatario', cliente)}
        ${selector('id_sucursal_origen', 'Sucursal de origen', sucursal)}
        ${selector('id_sucursal_destino', 'Sucursal de destino', sucursal)}
        ${selector('id_paquete', 'Paquete', paquete)}
        <div class="col-md-6 mb-3">
          <label class="form-label">Entrega estimada (opcional)</label>
          <input name="fecha_estimada_entrega" type="date" class="form-control">
        </div>
        <div class="col-12 mb-3">
          <label class="form-label">Dirección de entrega</label>
          <textarea name="direccion_entrega" class="form-control" rows="2" maxlength="500" required></textarea>
        </div>
      </div>
      <div id="costo" class="alert alert-info d-none"></div>
      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-primary">Registrar envío</button>
        <a href="#/envios" class="btn btn-outline-secondary">Volver</a>
      </div>
    </form>`;

  const f = contenedor.querySelector('#formEnvio');
  const alerta = contenedor.querySelector('#alerta');
  const costo = contenedor.querySelector('#costo');

  const hoy = new Date();
  hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
  f.fecha_estimada_entrega.min = hoy.toISOString().slice(0, 10);

  const mostrar = (tipo, html) => {
    alerta.className = `alert alert-${tipo}`;
    alerta.innerHTML = html;
    alerta.scrollIntoView({ block: 'nearest' });
  };

  f.id_destinatario.onchange = () => {
    const c = clientes.find((x) => x.id_cliente === Number(f.id_destinatario.value));
    f.direccion_entrega.value = c ? `${c.direccion}, ${c.ciudad}` : '';
  };

  f.id_paquete.onchange = () => {
    const p = paquetes.find((x) => x.id_paquete === Number(f.id_paquete.value));
    costo.classList.toggle('d-none', !p);
    if (p) costo.textContent = `Costo estimado. ${estimarCosto(p, tarifas)}`;
  };

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const envio = {
      id_remitente: Number(f.id_remitente.value),
      id_destinatario: Number(f.id_destinatario.value),
      id_sucursal_origen: Number(f.id_sucursal_origen.value),
      id_sucursal_destino: Number(f.id_sucursal_destino.value),
      id_paquete: Number(f.id_paquete.value),
      direccion_entrega: f.direccion_entrega.value.trim(),
      fecha_estimada_entrega: f.fecha_estimada_entrega.value
    };

    let msg = '';
    if (!envio.id_remitente || !envio.id_destinatario) msg = 'Seleccione remitente y destinatario';
    else if (envio.id_remitente === envio.id_destinatario) msg = 'El remitente y el destinatario deben ser distintos';
    else if (!envio.id_sucursal_origen || !envio.id_sucursal_destino) msg = 'Seleccione las sucursales';
    else if (!envio.id_paquete) msg = 'Seleccione un paquete';
    else if (envio.direccion_entrega.length < 5) msg = 'Escriba la dirección de entrega';
    else if (envio.fecha_estimada_entrega && envio.fecha_estimada_entrega < f.fecha_estimada_entrega.min) msg = 'La entrega estimada no puede ser una fecha pasada';
    if (msg) return mostrar('danger', escapeHTML(msg));

    const boton = f.querySelector('[type=submit]');
    boton.disabled = true;
    try {
      const r = await servicio.crear(envio);
      await render(contenedor);
      const a = contenedor.querySelector('#alerta');
      a.className = 'alert alert-success';
      a.innerHTML = `${escapeHTML(r.mensaje)}. Costo: L. ${Number(r.data.costo_envio).toFixed(2)}. <a href="#/envios">Ver lista</a>`;
    } catch (ex) {
      boton.disabled = false;
      mostrar('danger', escapeHTML(mensajeError(ex)));
    }
  });
}
