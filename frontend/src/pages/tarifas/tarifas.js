
import { crearModal } from '../../components/modal.js';
import * as servicio from '../../services/tarifas.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';
import { tieneRol, ROLES } from '../../utils/auth.js';
import {
  validarTexto,
  validarNumero,
  validarRango
} from '../../utils/validaciones.js';


let estado = { pagina: 1, busqueda: '', activa: '' };
let cache = [];
let modal;
let el;

const esAdmin = () => tieneRol(ROLES.ADMIN);

function alerta(tipo, texto) {
  const a = el.querySelector('#alerta');
  a.className = `alert alert-${tipo}`;
  a.textContent = texto;
  setTimeout(() => a.classList.add('d-none'), 4000);
}

async function cargar() {
  try {
    const filtros = {
      pagina: estado.pagina,
      limite: 10,
      busqueda: estado.busqueda
    };

    if (estado.activa !== '') filtros.activa = estado.activa;

    const { items, paginacion } = await servicio.listar(filtros);
    cache = items;

    el.querySelector('#filas').innerHTML = items.map((t) => `
      <tr>
        <td>${escapeHTML(t.nombre_tarifa)}</td>
        <td>${Number(t.peso_min_kg).toFixed(2)} kg</td>
        <td>${Number(t.peso_max_kg).toFixed(2)} kg</td>
        <td>L. ${Number(t.precio_base).toFixed(2)}</td>
        <td>L. ${Number(t.precio_kg_extra).toFixed(2)}</td>
        <td>
          <span class="badge ${t.activa ? 'bg-success' : 'bg-secondary'}">
            ${t.activa ? 'Activa' : 'Inactiva'}
          </span>
        </td>
        ${esAdmin() ? `
          <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-primary"
              data-accion="editar" data-id="${t.id_tarifa}">
              Editar
            </button>
            <button class="btn btn-sm btn-outline-warning"
              data-accion="estado" data-id="${t.id_tarifa}">
              ${t.activa ? 'Desactivar' : 'Activar'}
            </button>
          </td>` : ''}
      </tr>
    `).join('') || `
      <tr>
        <td colspan="${esAdmin() ? 7 : 6}" class="text-center text-muted">
          Sin resultados
        </td>
      </tr>`;

    el.querySelector('#paginacion').innerHTML = `
      <span class="text-muted">
        Página ${paginacion.pagina} de ${paginacion.totalPaginas}
        (${paginacion.total} tarifas)
      </span>
      <div>
        <button class="btn btn-sm btn-outline-secondary" id="btnPrev"
          ${paginacion.pagina <= 1 ? 'disabled' : ''}>Anterior</button>
        <button class="btn btn-sm btn-outline-secondary" id="btnNext"
          ${paginacion.pagina >= paginacion.totalPaginas ? 'disabled' : ''}>Siguiente</button>
      </div>`;

    el.querySelector('#btnPrev').onclick = () => {
      estado.pagina--;
      cargar();
    };

    el.querySelector('#btnNext').onclick = () => {
      estado.pagina++;
      cargar();
    };

  } catch (err) {
    alerta('danger', mensajeError(err));
  }
}

function abrirModal(tarifa) {
  const f = el.querySelector('#formTarifa');
  f.reset();
  f.classList.remove('was-validated');

  el.querySelector('#modalError').classList.add('d-none');
  f.id_tarifa.value = tarifa?.id_tarifa || '';

  el.querySelector('#tituloModal').textContent =
    tarifa ? 'Editar tarifa' : 'Nueva tarifa';

  if (tarifa) {
    f.nombre_tarifa.value = tarifa.nombre_tarifa;
    f.peso_min_kg.value = tarifa.peso_min_kg;
    f.peso_max_kg.value = tarifa.peso_max_kg;
    f.precio_base.value = tarifa.precio_base;
    f.precio_kg_extra.value = tarifa.precio_kg_extra;
  }

  modal.show();
}

async function guardar(e) {
  e.preventDefault();

  const f = e.target;
  const err = el.querySelector('#modalError');
  err.classList.add('d-none');

  const id = f.id_tarifa.value;

  const datos = {
    nombre_tarifa: f.nombre_tarifa.value.trim(),
    peso_min_kg: Number(f.peso_min_kg.value),
    peso_max_kg: Number(f.peso_max_kg.value),
    precio_base: Number(f.precio_base.value),
    precio_kg_extra: Number(f.precio_kg_extra.value)
  };

  let msg = '';

if (!validarTexto(datos.nombre_tarifa, 1, 80)) {
  msg = 'El nombre debe tener entre 1 y 80 caracteres';
} else if (!validarNumero(f.peso_min_kg.value, 0)) {
  msg = 'El peso mínimo no puede ser negativo';
} else if (!validarNumero(f.peso_max_kg.value, 0)) {
  msg = 'El peso máximo debe ser mayor que cero';
} else if (!validarRango(datos.peso_min_kg, datos.peso_max_kg)) {
  msg = 'El peso máximo debe ser mayor que el mínimo';
} else if (!validarNumero(f.precio_base.value, 0)) {
  msg = 'El precio base no puede ser negativo';
} else if (!validarNumero(f.precio_kg_extra.value, 0)) {
  msg = 'El precio por kg extra no puede ser negativo';
}

  if (msg) {
    err.textContent = msg;
    err.classList.remove('d-none');
    return;
  }

  try {
    if (id) {
      await servicio.actualizar(id, datos);
    } else {
      await servicio.crear({ ...datos, activa: true });
    }

    modal.hide();
    alerta('success', id ? 'Tarifa actualizada correctamente' :
      'Tarifa creada correctamente');

    cargar();

  } catch (ex) {
    err.textContent = mensajeError(ex);
    err.classList.remove('d-none');
  }
}

export function render(contenedor) {
  el = contenedor;
  estado = { pagina: 1, busqueda: '', activa: '' };

  el.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Tarifas</h3>
      ${esAdmin() ? `
        <button id="btnNuevo" class="btn btn-primary">Nueva tarifa</button>
      ` : ''}
    </div>

    <div id="alerta" class="alert d-none"></div>

    <div class="d-flex flex-wrap gap-2 mb-3">
      <div class="input-group" style="max-width:420px">
        <input id="busqueda" class="form-control"
          placeholder="Buscar tarifa por nombre">
        <button id="btnBuscar" class="btn btn-outline-secondary">Buscar</button>
      </div>

      <select id="filtroEstado" class="form-select" style="max-width:180px">
        <option value="">Todas las tarifas</option>
        <option value="true">Activas</option>
        <option value="false">Inactivas</option>
      </select>
    </div>

    <div class="table-responsive bg-white rounded shadow-sm">
      <table class="table table-striped align-middle mb-0">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Peso mínimo</th>
            <th>Peso máximo</th>
            <th>Precio base</th>
            <th>Precio kg extra</th>
            <th>Estado</th>
            ${esAdmin() ? '<th class="text-end">Acciones</th>' : ''}
          </tr>
        </thead>
        <tbody id="filas"></tbody>
      </table>
    </div>

    <div id="paginacion"
      class="d-flex justify-content-between align-items-center mt-3">
    </div>

    ${esAdmin() ? `
      <div class="modal fade" id="modalTarifa" tabindex="-1">
        <div class="modal-dialog">
          <form class="modal-content" id="formTarifa" novalidate>
            <div class="modal-header">
              <h5 class="modal-title" id="tituloModal"></h5>
              <button type="button" class="btn-close"
                data-bs-dismiss="modal"></button>
            </div>

            <div class="modal-body">
              <div id="modalError" class="alert alert-danger d-none"></div>

              <input type="hidden" name="id_tarifa">

              <div class="mb-3">
                <label class="form-label">Nombre de la tarifa</label>
                <input name="nombre_tarifa" class="form-control"
                  maxlength="80" required>
              </div>

              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Peso mínimo (kg)</label>
                  <input name="peso_min_kg" type="number"
                    class="form-control" min="0" step="0.01" required>
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">Peso máximo (kg)</label>
                  <input name="peso_max_kg" type="number"
                    class="form-control" min="0.01" step="0.01" required>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Precio base (L.)</label>
                <input name="precio_base" type="number"
                  class="form-control" min="0" step="0.01" required>
              </div>

              <div class="mb-3">
                <label class="form-label">Precio por kg extra (L.)</label>
                <input name="precio_kg_extra" type="number"
                  class="form-control" min="0" step="0.01" required>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-secondary"
                data-bs-dismiss="modal">Cancelar</button>
              <button type="submit" class="btn btn-primary">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    ` : ''}
  `;

  if (esAdmin()) {
    modal = crearModal(el.querySelector('#modalTarifa'));

    el.querySelector('#btnNuevo').onclick = () => abrirModal(null);

    el.querySelector('#formTarifa').addEventListener('submit', guardar);

    el.querySelector('#filas').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-accion]');
      if (!btn) return;

      const tarifa = cache.find((t) =>
        t.id_tarifa === Number(btn.dataset.id)
      );

      if (!tarifa) return;

      if (btn.dataset.accion === 'editar') {
        return abrirModal(tarifa);
      }

      if (btn.dataset.accion === 'estado') {
        const nuevoEstado = !tarifa.activa;

        if (confirm(`¿Desea ${nuevoEstado ? 'activar' : 'desactivar'} la tarifa ${tarifa.nombre_tarifa}?`)) {
          try {
            await servicio.cambiarEstado(tarifa.id_tarifa, nuevoEstado);
            alerta('success', nuevoEstado ?
              'Tarifa activada' : 'Tarifa desactivada');
            cargar();
          } catch (ex) {
            alerta('danger', mensajeError(ex));
          }
        }
      }
    });
  }

  const buscar = () => {
    estado.busqueda = el.querySelector('#busqueda').value.trim();
    estado.pagina = 1;
    cargar();
  };

  el.querySelector('#btnBuscar').onclick = buscar;

  el.querySelector('#busqueda').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') buscar();
  });

  el.querySelector('#filtroEstado').onchange = (e) => {
    estado.activa = e.target.value;
    estado.pagina = 1;
    cargar();
  };

  cargar();
}
