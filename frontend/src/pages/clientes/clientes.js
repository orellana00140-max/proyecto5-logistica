// Página: Clientes — Responsable: Persona 2
import { Modal } from 'bootstrap';
import * as servicio from '../../services/clientes.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';
import { renderTabla, badgeEstado } from '../../components/tabla.js';
import { renderPaginacion } from '../../components/paginacion.js';

const CIUDADES = [
  'Tegucigalpa', 'San Pedro Sula', 'La Ceiba', 'Choluteca', 'Comayagua', 'El Progreso',
  'Danlí', 'Juticalpa', 'Siguatepeque', 'Santa Rosa de Copán', 'Tocoa', 'Roatán'
];

let estado = { pagina: 1, busqueda: '', activo: '', tipo_documento: '' };
let modal;
let el;

function alerta(tipo, texto) {
  const a = el.querySelector('#alerta');
  a.className = `alert alert-${tipo}`;
  a.textContent = texto;
  setTimeout(() => a.classList.add('d-none'), 4000);
}

async function cargar() {
  try {
    const { items, paginacion } = await servicio.listar({
      pagina: estado.pagina,
      limite: 10,
      busqueda: estado.busqueda,
      activo: estado.activo,
      tipo_documento: estado.tipo_documento
    });

    renderTabla(el.querySelector('#tabla'), {
      idCampo: 'id_cliente',
      filas: items,
      mensajeVacio: 'No se encontraron clientes',
      columnas: [
        { titulo: 'Documento', render: (c) => `<span class="badge bg-light text-dark border">${escapeHTML(c.tipo_documento)}</span> ${escapeHTML(c.numero_documento)}` },
        { titulo: 'Nombre', campo: 'nombre_completo' },
        { titulo: 'Teléfono', campo: 'telefono' },
        { titulo: 'Correo', render: (c) => escapeHTML(c.correo || '—') },
        { titulo: 'Ciudad', campo: 'ciudad' },
        { titulo: 'Estado', render: (c) => badgeEstado(c.activo) }
      ],
      acciones: [
        { accion: 'editar', texto: 'Editar', clase: 'btn-outline-primary' },
        { accion: 'estado', texto: (c) => (c.activo ? 'Desactivar' : 'Activar'), clase: 'btn-outline-warning' }
      ],
      onAccion: accionTabla
    });

    renderPaginacion(el.querySelector('#paginacion'), paginacion, {
      etiqueta: 'clientes',
      onCambiar: (p) => { estado.pagina = p; cargar(); }
    });
  } catch (err) {
    alerta('danger', mensajeError(err));
  }
}

async function accionTabla(accion, cliente) {
  if (accion === 'editar') return abrirModal(cliente);
  if (confirm(`¿${cliente.activo ? 'Desactivar' : 'Activar'} a ${cliente.nombre_completo}?`)) {
    try {
      await servicio.cambiarEstado(cliente.id_cliente, !cliente.activo);
      alerta('success', cliente.activo ? 'Cliente desactivado' : 'Cliente activado');
      cargar();
    } catch (ex) {
      alerta('danger', mensajeError(ex));
    }
  }
}

function abrirModal(cliente) {
  const f = el.querySelector('#formCliente');
  f.reset();
  el.querySelector('#modalError').classList.add('d-none');
  f.id_cliente.value = cliente?.id_cliente || '';
  el.querySelector('#tituloModal').textContent = cliente ? 'Editar cliente' : 'Nuevo cliente';
  if (cliente) {
    f.tipo_documento.value = cliente.tipo_documento;
    f.numero_documento.value = cliente.numero_documento;
    f.nombre_completo.value = cliente.nombre_completo;
    f.telefono.value = cliente.telefono;
    f.correo.value = cliente.correo || '';
    f.direccion.value = cliente.direccion;
    f.ciudad.value = cliente.ciudad;
  }
  modal.show();
}

function validar(d) {
  if (!d.numero_documento || d.numero_documento.length < 5) return 'El documento debe tener al menos 5 caracteres';
  if (!/^[A-Za-z0-9-]+$/.test(d.numero_documento)) return 'El documento solo admite letras, números y guiones';
  if (d.nombre_completo.length < 3) return 'El nombre debe tener al menos 3 caracteres';
  if (!/^[0-9+\-\s()]{7,25}$/.test(d.telefono)) return 'Teléfono inválido (mínimo 7 dígitos)';
  if (d.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) return 'Correo inválido';
  if (d.direccion.length < 5) return 'La dirección debe tener al menos 5 caracteres';
  if (d.ciudad.length < 2) return 'Indique la ciudad';
  return '';
}

async function guardar(e) {
  e.preventDefault();
  const f = e.target;
  const err = el.querySelector('#modalError');
  err.classList.add('d-none');

  const id = f.id_cliente.value;
  const datos = {
    tipo_documento: f.tipo_documento.value,
    numero_documento: f.numero_documento.value.trim(),
    nombre_completo: f.nombre_completo.value.trim(),
    telefono: f.telefono.value.trim(),
    correo: f.correo.value.trim(),
    direccion: f.direccion.value.trim(),
    ciudad: f.ciudad.value.trim()
  };

  const msg = validar(datos);
  if (msg) { err.textContent = msg; err.classList.remove('d-none'); return; }

  try {
    if (id) await servicio.actualizar(id, datos);
    else await servicio.crear(datos);
    modal.hide();
    alerta('success', id ? 'Cliente actualizado' : 'Cliente creado');
    cargar();
  } catch (ex) {
    err.textContent = mensajeError(ex);
    err.classList.remove('d-none');
  }
}

export async function render(contenedor) {
  el = contenedor;
  estado = { pagina: 1, busqueda: '', activo: '', tipo_documento: '' };

  el.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Clientes</h3>
      <button id="btnNuevo" class="btn btn-primary">Nuevo cliente</button>
    </div>
    <div id="alerta" class="alert d-none"></div>

    <div class="row g-2 mb-3">
      <div class="col-md-5">
        <div class="input-group">
          <input id="busqueda" class="form-control" placeholder="Buscar por nombre, documento, correo o teléfono">
          <button id="btnBuscar" class="btn btn-outline-secondary">Buscar</button>
        </div>
      </div>
      <div class="col-md-3">
        <select id="filtroTipo" class="form-select">
          <option value="">Todos los documentos</option>
          <option value="DNI">DNI</option>
          <option value="RTN">RTN</option>
          <option value="Pasaporte">Pasaporte</option>
        </select>
      </div>
      <div class="col-md-3">
        <select id="filtroEstado" class="form-select">
          <option value="">Todos los estados</option>
          <option value="true">Activos</option>
          <option value="false">Inactivos</option>
        </select>
      </div>
    </div>

    <div id="tabla"></div>
    <div id="paginacion"></div>

    <div class="modal fade" id="modalCliente" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <form class="modal-content" id="formCliente" novalidate>
          <div class="modal-header">
            <h5 class="modal-title" id="tituloModal"></h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div id="modalError" class="alert alert-danger d-none"></div>
            <input type="hidden" name="id_cliente">
            <div class="row g-3">
              <div class="col-md-4">
                <label class="form-label">Tipo de documento</label>
                <select name="tipo_documento" class="form-select">
                  <option value="DNI">DNI</option>
                  <option value="RTN">RTN</option>
                  <option value="Pasaporte">Pasaporte</option>
                </select>
              </div>
              <div class="col-md-8">
                <label class="form-label">Número de documento</label>
                <input name="numero_documento" class="form-control" maxlength="30" placeholder="Ej. 0801-1990-12345">
              </div>
              <div class="col-12">
                <label class="form-label">Nombre completo / Razón social</label>
                <input name="nombre_completo" class="form-control" maxlength="120">
              </div>
              <div class="col-md-6">
                <label class="form-label">Teléfono</label>
                <input name="telefono" class="form-control" maxlength="25" placeholder="Ej. 9900-1122">
              </div>
              <div class="col-md-6">
                <label class="form-label">Correo (opcional)</label>
                <input name="correo" type="email" class="form-control" maxlength="120">
              </div>
              <div class="col-md-8">
                <label class="form-label">Dirección</label>
                <input name="direccion" class="form-control" maxlength="300" placeholder="Colonia, calle, casa/edificio">
              </div>
              <div class="col-md-4">
                <label class="form-label">Ciudad</label>
                <input name="ciudad" class="form-control" maxlength="80" list="listaCiudades">
                <datalist id="listaCiudades">
                  ${CIUDADES.map((c) => `<option value="${escapeHTML(c)}"></option>`).join('')}
                </datalist>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
            <button type="submit" class="btn btn-primary">Guardar</button>
          </div>
        </form>
      </div>
    </div>`;

  modal = new Modal(el.querySelector('#modalCliente'));
  el.querySelector('#btnNuevo').onclick = () => abrirModal(null);
  el.querySelector('#formCliente').addEventListener('submit', guardar);

  const buscar = () => {
    estado.busqueda = el.querySelector('#busqueda').value.trim();
    estado.tipo_documento = el.querySelector('#filtroTipo').value;
    estado.activo = el.querySelector('#filtroEstado').value;
    estado.pagina = 1;
    cargar();
  };
  el.querySelector('#btnBuscar').onclick = buscar;
  el.querySelector('#busqueda').addEventListener('keydown', (e) => { if (e.key === 'Enter') buscar(); });
  el.querySelector('#filtroTipo').onchange = buscar;
  el.querySelector('#filtroEstado').onchange = buscar;

  cargar();
}
