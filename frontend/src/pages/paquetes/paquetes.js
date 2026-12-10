import { crearModal } from '../../components/modal.js';
import * as servicio from '../../services/paquetes.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';
import {
  validarTexto,
  validarNumero
} from '../../utils/validaciones.js';



let estado = { pagina: 1, busqueda: '' };
let cache = [];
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
    const resultado = await servicio.listar({
      pagina: estado.pagina,
      limite: 10,
      busqueda: estado.busqueda
    });

    cache = resultado.items;

    el.querySelector('#filas').innerHTML = cache.map(p => `
      <tr>
        <td>${escapeHTML(p.descripcion)}</td>
        <td>${p.peso_kg} kg</td>
        <td>${p.largo_cm} × ${p.ancho_cm} × ${p.alto_cm} cm</td>
        <td>L. ${Number(p.valor_declarado).toFixed(2)}</td>
        <td>${p.fragil ? 'Sí' : 'No'}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary"
            data-accion="editar" data-id="${p.id_paquete}">
            Editar
          </button>
        </td>
      </tr>
    `).join('') || `
      <tr><td colspan="6" class="text-center text-muted">
        No hay paquetes registrados
      </td></tr>`;

    const pag = resultado.paginacion;

    el.querySelector('#paginacion').innerHTML = `
      <span class="text-muted">
        Página ${pag.pagina} de ${pag.totalPaginas}
        (${pag.total} paquetes)
      </span>
      <div>
        <button id="btnPrev" class="btn btn-sm btn-outline-secondary"
          ${pag.pagina <= 1 ? 'disabled' : ''}>Anterior</button>
        <button id="btnNext" class="btn btn-sm btn-outline-secondary"
          ${pag.pagina >= pag.totalPaginas ? 'disabled' : ''}>Siguiente</button>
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

function abrirModal(paquete) {
  const f = el.querySelector('#formPaquete');
  f.reset();
  f.classList.remove('was-validated');

  el.querySelector('#modalError').classList.add('d-none');
  f.id_paquete.value = paquete?.id_paquete || '';

  el.querySelector('#tituloModal').textContent =
    paquete ? 'Editar paquete' : 'Nuevo paquete';

  if (paquete) {
    f.descripcion.value = paquete.descripcion;
    f.peso_kg.value = paquete.peso_kg;
    f.largo_cm.value = paquete.largo_cm;
    f.ancho_cm.value = paquete.ancho_cm;
    f.alto_cm.value = paquete.alto_cm;
    f.valor_declarado.value = paquete.valor_declarado;
    f.fragil.checked = paquete.fragil;
  }

  modal.show();
}

async function guardar(e) {
  e.preventDefault();

  const f = e.target;
  const err = el.querySelector('#modalError');
  err.classList.add('d-none');

  const id = f.id_paquete.value;

  const datos = {
    descripcion: f.descripcion.value.trim(),
    peso_kg: Number(f.peso_kg.value),
    largo_cm: Number(f.largo_cm.value),
    ancho_cm: Number(f.ancho_cm.value),
    alto_cm: Number(f.alto_cm.value),
    valor_declarado: Number(f.valor_declarado.value),
    fragil: f.fragil.checked
  };

  let msg = '';

if (!validarTexto(datos.descripcion, 3, 255)) {
  msg = 'La descripción debe tener entre 3 y 255 caracteres';
} else if (!validarNumero(f.peso_kg.value, 0.01)) {
  msg = 'El peso debe ser mayor que cero';
} else if (!validarNumero(f.largo_cm.value, 0.01)) {
  msg = 'El largo debe ser mayor que cero';
} else if (!validarNumero(f.ancho_cm.value, 0.01)) {
  msg = 'El ancho debe ser mayor que cero';
} else if (!validarNumero(f.alto_cm.value, 0.01)) {
  msg = 'El alto debe ser mayor que cero';
} else if (!validarNumero(f.valor_declarado.value, 0)) {
  msg = 'El valor declarado no puede ser negativo';
}

  try {
    if (id) await servicio.actualizar(id, datos);
    else await servicio.crear(datos);

    modal.hide();
    alerta('success', id ? 'Paquete actualizado' : 'Paquete registrado');
    cargar();

  } catch (ex) {
    err.textContent = mensajeError(ex);
    err.classList.remove('d-none');
  }
}

export function render(contenedor) {
  el = contenedor;
  estado = { pagina: 1, busqueda: '' };

  el.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Paquetes</h3>
      <button id="btnNuevo" class="btn btn-primary">Nuevo paquete</button>
    </div>

    <div id="alerta" class="alert d-none"></div>

    <div class="input-group mb-3" style="max-width:420px">
      <input id="busqueda" class="form-control"
        placeholder="Buscar paquete por descripción">
      <button id="btnBuscar" class="btn btn-outline-secondary">
        Buscar
      </button>
    </div>

    <div class="table-responsive bg-white rounded shadow-sm">
      <table class="table table-striped align-middle mb-0">
        <thead>
          <tr>
            <th>Descripción</th>
            <th>Peso</th>
            <th>Dimensiones</th>
            <th>Valor declarado</th>
            <th>Frágil</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="filas"></tbody>
      </table>
    </div>

    <div id="paginacion"
      class="d-flex justify-content-between align-items-center mt-3">
    </div>

    <div class="modal fade" id="modalPaquete" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <form class="modal-content" id="formPaquete">
          <div class="modal-header">
            <h5 class="modal-title" id="tituloModal"></h5>
            <button type="button" class="btn-close"
              data-bs-dismiss="modal"></button>
          </div>

          <div class="modal-body">
            <div id="modalError" class="alert alert-danger d-none"></div>
            <input type="hidden" name="id_paquete">

            <div class="mb-3">
              <label class="form-label">Descripción</label>
              <input name="descripcion" class="form-control"
                minlength="3" maxlength="255" required>
            </div>

            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Peso (kg)</label>
                <input name="peso_kg" type="number" step="0.01"
                  min="0.01" class="form-control" required>
              </div>

              <div class="col-md-6 mb-3">
                <label class="form-label">Valor declarado (L.)</label>
                <input name="valor_declarado" type="number"
                  step="0.01" min="0" class="form-control"
                  value="0" required>
              </div>
            </div>

            <label class="form-label">Dimensiones (cm)</label>
            <div class="row">
              <div class="col-md-4 mb-3">
                <input name="largo_cm" type="number" step="0.01"
                  min="0.01" placeholder="Largo"
                  class="form-control" required>
              </div>
              <div class="col-md-4 mb-3">
                <input name="ancho_cm" type="number" step="0.01"
                  min="0.01" placeholder="Ancho"
                  class="form-control" required>
              </div>
              <div class="col-md-4 mb-3">
                <input name="alto_cm" type="number" step="0.01"
                  min="0.01" placeholder="Alto"
                  class="form-control" required>
              </div>
            </div>

            <div class="form-check">
              <input name="fragil" type="checkbox"
                class="form-check-input" id="fragil">
              <label class="form-check-label" for="fragil">
                ¿Es un paquete frágil?
              </label>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary"
              data-bs-dismiss="modal">Cancelar</button>
            <button type="submit" class="btn btn-primary">
              Guardar paquete
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

 modal = crearModal(el.querySelector('#modalPaquete'));

  el.querySelector('#btnNuevo').onclick = () => abrirModal(null);
  el.querySelector('#formPaquete').addEventListener('submit', guardar);

  const buscar = () => {
    estado.busqueda = el.querySelector('#busqueda').value.trim();
    estado.pagina = 1;
    cargar();
  };

  el.querySelector('#btnBuscar').onclick = buscar;

  el.querySelector('#busqueda').addEventListener('keydown', e => {
    if (e.key === 'Enter') buscar();
  });

  el.querySelector('#filas').addEventListener('click', e => {
    const btn = e.target.closest('button[data-accion]');
    if (!btn) return;

    const paquete = cache.find(
      p => p.id_paquete === Number(btn.dataset.id)
    );

    if (paquete) abrirModal(paquete);
  });

  cargar();
}
