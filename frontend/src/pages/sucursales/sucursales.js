// Página: Sucursales — Responsable: Persona 2
// Administrador: crea, edita y activa/desactiva. Operador: solo consulta.
import { Modal } from 'bootstrap';
import * as servicio from '../../services/sucursales.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';
import { tieneRol, ROLES } from '../../utils/auth.js';
import { renderTabla, badgeEstado } from '../../components/tabla.js';
import { renderPaginacion } from '../../components/paginacion.js';

const DEPARTAMENTOS = [
  'Atlántida', 'Choluteca', 'Colón', 'Comayagua', 'Copán', 'Cortés', 'El Paraíso',
  'Francisco Morazán', 'Gracias a Dios', 'Intibucá', 'Islas de la Bahía', 'La Paz',
  'Lempira', 'Ocotepeque', 'Olancho', 'Santa Bárbara', 'Valle', 'Yoro'
];

let estado = { pagina: 1, busqueda: '', activa: '', departamento: '' };
let modal;
let el;
let esAdmin = false;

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
      activa: estado.activa,
      departamento: estado.departamento
    });

    renderTabla(el.querySelector('#tabla'), {
      idCampo: 'id_sucursal',
      filas: items,
      mensajeVacio: 'No se encontraron sucursales',
      columnas: [
        { titulo: 'Código', render: (s) => `<span class="badge bg-light text-dark border">${escapeHTML(s.codigo_sucursal)}</span>` },
        { titulo: 'Nombre', campo: 'nombre' },
        { titulo: 'Ciudad', campo: 'ciudad' },
        { titulo: 'Departamento', campo: 'departamento' },
        { titulo: 'Teléfono', render: (s) => escapeHTML(s.telefono || '—') },
        { titulo: 'Estado', render: (s) => badgeEstado(s.activa, 'Activa', 'Inactiva') }
      ],
      acciones: esAdmin ? [
        { accion: 'editar', texto: 'Editar', clase: 'btn-outline-primary' },
        { accion: 'estado', texto: (s) => (s.activa ? 'Desactivar' : 'Activar'), clase: 'btn-outline-warning' }
      ] : [],
      onAccion: accionTabla
    });

    renderPaginacion(el.querySelector('#paginacion'), paginacion, {
      etiqueta: 'sucursales',
      onCambiar: (p) => { estado.pagina = p; cargar(); }
    });
  } catch (err) {
    alerta('danger', mensajeError(err));
  }
}

async function accionTabla(accion, sucursal) {
  if (accion === 'editar') return abrirModal(sucursal);
  if (confirm(`¿${sucursal.activa ? 'Desactivar' : 'Activar'} la sucursal ${sucursal.nombre}?`)) {
    try {
      await servicio.cambiarEstado(sucursal.id_sucursal, !sucursal.activa);
      alerta('success', sucursal.activa ? 'Sucursal desactivada' : 'Sucursal activada');
      cargar();
    } catch (ex) {
      alerta('danger', mensajeError(ex));
    }
  }
}

function abrirModal(sucursal) {
  const f = el.querySelector('#formSucursal');
  f.reset();
  el.querySelector('#modalError').classList.add('d-none');
  f.id_sucursal.value = sucursal?.id_sucursal || '';
  el.querySelector('#tituloModal').textContent = sucursal ? 'Editar sucursal' : 'Nueva sucursal';
  if (sucursal) {
    f.codigo_sucursal.value = sucursal.codigo_sucursal;
    f.nombre.value = sucursal.nombre;
    f.ciudad.value = sucursal.ciudad;
    f.departamento.value = sucursal.departamento;
    f.direccion.value = sucursal.direccion;
    f.telefono.value = sucursal.telefono || '';
  }
  modal.show();
}

function validar(d) {
  if (!/^[A-Za-z0-9-]{3,20}$/.test(d.codigo_sucursal)) return 'Código de 3 a 20 caracteres (letras, números y guiones), ej. SUC-LCE';
  if (d.nombre.length < 3) return 'El nombre debe tener al menos 3 caracteres';
  if (d.ciudad.length < 2) return 'Indique la ciudad';
  if (!d.departamento) return 'Seleccione el departamento';
  if (d.direccion.length < 5) return 'La dirección debe tener al menos 5 caracteres';
  if (d.telefono && !/^[0-9+\-\s()]{7,25}$/.test(d.telefono)) return 'Teléfono inválido (mínimo 7 dígitos)';
  return '';
}

async function guardar(e) {
  e.preventDefault();
  const f = e.target;
  const err = el.querySelector('#modalError');
  err.classList.add('d-none');

  const id = f.id_sucursal.value;
  const datos = {
    codigo_sucursal: f.codigo_sucursal.value.trim().toUpperCase(),
    nombre: f.nombre.value.trim(),
    ciudad: f.ciudad.value.trim(),
    departamento: f.departamento.value,
    direccion: f.direccion.value.trim(),
    telefono: f.telefono.value.trim()
  };

  const msg = validar(datos);
  if (msg) { err.textContent = msg; err.classList.remove('d-none'); return; }

  try {
    if (id) await servicio.actualizar(id, datos);
    else await servicio.crear(datos);
    modal.hide();
    alerta('success', id ? 'Sucursal actualizada' : 'Sucursal creada');
    cargar();
  } catch (ex) {
    err.textContent = mensajeError(ex);
    err.classList.remove('d-none');
  }
}

export async function render(contenedor) {
  el = contenedor;
  esAdmin = tieneRol(ROLES.ADMIN);
  estado = { pagina: 1, busqueda: '', activa: '', departamento: '' };

  el.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Sucursales</h3>
      ${esAdmin ? '<button id="btnNuevo" class="btn btn-primary">Nueva sucursal</button>' : ''}
    </div>
    <div id="alerta" class="alert d-none"></div>

    <div class="row g-2 mb-3">
      <div class="col-md-5">
        <div class="input-group">
          <input id="busqueda" class="form-control" placeholder="Buscar por nombre, código o ciudad">
          <button id="btnBuscar" class="btn btn-outline-secondary">Buscar</button>
        </div>
      </div>
      <div class="col-md-4">
        <select id="filtroDepto" class="form-select">
          <option value="">Todos los departamentos</option>
          ${DEPARTAMENTOS.map((d) => `<option value="${escapeHTML(d)}">${escapeHTML(d)}</option>`).join('')}
        </select>
      </div>
      <div class="col-md-3">
        <select id="filtroEstado" class="form-select">
          <option value="">Todos los estados</option>
          <option value="true">Activas</option>
          <option value="false">Inactivas</option>
        </select>
      </div>
    </div>

    <div id="tabla"></div>
    <div id="paginacion"></div>

    ${esAdmin ? `
    <div class="modal fade" id="modalSucursal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <form class="modal-content" id="formSucursal" novalidate>
          <div class="modal-header">
            <h5 class="modal-title" id="tituloModal"></h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div id="modalError" class="alert alert-danger d-none"></div>
            <input type="hidden" name="id_sucursal">
            <div class="row g-3">
              <div class="col-md-4">
                <label class="form-label">Código</label>
                <input name="codigo_sucursal" class="form-control text-uppercase" maxlength="20" placeholder="SUC-LCE">
              </div>
              <div class="col-md-8">
                <label class="form-label">Nombre</label>
                <input name="nombre" class="form-control" maxlength="100">
              </div>
              <div class="col-md-6">
                <label class="form-label">Ciudad</label>
                <input name="ciudad" class="form-control" maxlength="80">
              </div>
              <div class="col-md-6">
                <label class="form-label">Departamento</label>
                <select name="departamento" class="form-select">
                  <option value="">Seleccione...</option>
                  ${DEPARTAMENTOS.map((d) => `<option value="${escapeHTML(d)}">${escapeHTML(d)}</option>`).join('')}
                </select>
              </div>
              <div class="col-md-8">
                <label class="form-label">Dirección</label>
                <input name="direccion" class="form-control" maxlength="300">
              </div>
              <div class="col-md-4">
                <label class="form-label">Teléfono (opcional)</label>
                <input name="telefono" class="form-control" maxlength="25" placeholder="2230-3030">
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
            <button type="submit" class="btn btn-primary">Guardar</button>
          </div>
        </form>
      </div>
    </div>` : ''}`;

  if (esAdmin) {
    modal = new Modal(el.querySelector('#modalSucursal'));
    el.querySelector('#btnNuevo').onclick = () => abrirModal(null);
    el.querySelector('#formSucursal').addEventListener('submit', guardar);
  }

  const buscar = () => {
    estado.busqueda = el.querySelector('#busqueda').value.trim();
    estado.departamento = el.querySelector('#filtroDepto').value;
    estado.activa = el.querySelector('#filtroEstado').value;
    estado.pagina = 1;
    cargar();
  };
  el.querySelector('#btnBuscar').onclick = buscar;
  el.querySelector('#busqueda').addEventListener('keydown', (e) => { if (e.key === 'Enter') buscar(); });
  el.querySelector('#filtroDepto').onchange = buscar;
  el.querySelector('#filtroEstado').onchange = buscar;

  cargar();
}
