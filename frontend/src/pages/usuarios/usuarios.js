import { Modal } from 'bootstrap';
import * as servicio from '../../services/usuarios.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';

let estado = { pagina: 1, busqueda: '' };
let cache = [];
let roles = [];
let modal;
let el; // contenedor raíz de la página

function alerta(tipo, texto) {
  const a = el.querySelector('#alerta');
  a.className = `alert alert-${tipo}`;
  a.textContent = texto;
  setTimeout(() => a.classList.add('d-none'), 4000);
}

async function cargar() {
  try {
    const { items, paginacion } = await servicio.listar({
      pagina: estado.pagina, limite: 10, busqueda: estado.busqueda
    });
    cache = items;
    el.querySelector('#filas').innerHTML = items.map((u) => `
      <tr>
        <td>${escapeHTML(u.nombre_completo)}</td>
        <td>${escapeHTML(u.correo)}</td>
        <td>${escapeHTML(u.rol)}</td>
        <td>${escapeHTML(u.telefono || '')}</td>
        <td><span class="badge ${u.activo ? 'bg-success' : 'bg-secondary'}">${u.activo ? 'Activo' : 'Inactivo'}</span></td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary" data-accion="editar" data-id="${u.id_usuario}">Editar</button>
          <button class="btn btn-sm btn-outline-warning" data-accion="estado" data-id="${u.id_usuario}">${u.activo ? 'Desactivar' : 'Activar'}</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted">Sin resultados</td></tr>';

    el.querySelector('#paginacion').innerHTML = `
      <span class="text-muted">Página ${paginacion.pagina} de ${paginacion.totalPaginas} (${paginacion.total} usuarios)</span>
      <div>
        <button class="btn btn-sm btn-outline-secondary" id="btnPrev" ${paginacion.pagina <= 1 ? 'disabled' : ''}>Anterior</button>
        <button class="btn btn-sm btn-outline-secondary" id="btnNext" ${paginacion.pagina >= paginacion.totalPaginas ? 'disabled' : ''}>Siguiente</button>
      </div>`;
    el.querySelector('#btnPrev').onclick = () => { estado.pagina--; cargar(); };
    el.querySelector('#btnNext').onclick = () => { estado.pagina++; cargar(); };
  } catch (err) {
    alerta('danger', mensajeError(err));
  }
}

function abrirModal(usuario) {
  const f = el.querySelector('#formUsuario');
  f.reset();
  f.classList.remove('was-validated');
  el.querySelector('#modalError').classList.add('d-none');
  f.id_usuario.value = usuario?.id_usuario || '';
  el.querySelector('#tituloModal').textContent = usuario ? 'Editar usuario' : 'Nuevo usuario';
  el.querySelector('#grupoPassword').classList.toggle('d-none', Boolean(usuario));
  if (usuario) {
    f.nombre_completo.value = usuario.nombre_completo;
    f.correo.value = usuario.correo;
    f.telefono.value = usuario.telefono || '';
    f.id_rol.value = usuario.id_rol;
  }
  modal.show();
}

async function guardar(e) {
  e.preventDefault();
  const f = e.target;
  const err = el.querySelector('#modalError');
  err.classList.add('d-none');

  const id = f.id_usuario.value;
  const datos = {
    nombre_completo: f.nombre_completo.value.trim(),
    correo: f.correo.value.trim(),
    telefono: f.telefono.value.trim(),
    id_rol: parseInt(f.id_rol.value, 10)
  };

  // Validación en frontend
  let msg = '';
  if (datos.nombre_completo.length < 3) msg = 'El nombre debe tener al menos 3 caracteres';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) msg = 'Correo inválido';
  else if (!datos.id_rol) msg = 'Seleccione un rol';
  else if (!id && f.password.value.length < 8) msg = 'La contraseña debe tener al menos 8 caracteres';
  if (msg) { err.textContent = msg; err.classList.remove('d-none'); return; }

  try {
    if (id) await servicio.actualizar(id, datos);
    else await servicio.crear({ ...datos, password: f.password.value });
    modal.hide();
    alerta('success', id ? 'Usuario actualizado' : 'Usuario creado');
    cargar();
  } catch (ex) {
    err.textContent = mensajeError(ex);
    err.classList.remove('d-none');
  }
}

export async function render(contenedor) {
  el = contenedor;
  estado = { pagina: 1, busqueda: '' };

  try { roles = await servicio.roles(); } catch (e) { roles = []; }

  el.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Usuarios</h3>
      <button id="btnNuevo" class="btn btn-primary">Nuevo usuario</button>
    </div>
    <div id="alerta" class="alert d-none"></div>
    <div class="input-group mb-3" style="max-width:420px">
      <input id="busqueda" class="form-control" placeholder="Buscar por nombre o correo">
      <button id="btnBuscar" class="btn btn-outline-secondary">Buscar</button>
    </div>
    <div class="table-responsive bg-white rounded shadow-sm">
      <table class="table table-striped align-middle mb-0">
        <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Teléfono</th><th>Estado</th><th></th></tr></thead>
        <tbody id="filas"></tbody>
      </table>
    </div>
    <div id="paginacion" class="d-flex justify-content-between align-items-center mt-3"></div>

    <div class="modal fade" id="modalUsuario" tabindex="-1">
      <div class="modal-dialog">
        <form class="modal-content" id="formUsuario" novalidate>
          <div class="modal-header">
            <h5 class="modal-title" id="tituloModal"></h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div id="modalError" class="alert alert-danger d-none"></div>
            <input type="hidden" name="id_usuario">
            <div class="mb-3"><label class="form-label">Nombre completo</label><input name="nombre_completo" class="form-control" maxlength="120"></div>
            <div class="mb-3"><label class="form-label">Correo</label><input name="correo" type="email" class="form-control" maxlength="120"></div>
            <div class="mb-3"><label class="form-label">Teléfono</label><input name="telefono" class="form-control" maxlength="25"></div>
            <div class="mb-3"><label class="form-label">Rol</label>
              <select name="id_rol" class="form-select">
                <option value="">Seleccione...</option>
                ${roles.map((r) => `<option value="${r.id_rol}">${escapeHTML(r.nombre_rol)}</option>`).join('')}
              </select>
            </div>
            <div class="mb-3" id="grupoPassword"><label class="form-label">Contraseña (mínimo 8 caracteres)</label><input name="password" type="password" class="form-control" autocomplete="new-password"></div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
            <button type="submit" class="btn btn-primary">Guardar</button>
          </div>
        </form>
      </div>
    </div>`;

  modal = new Modal(el.querySelector('#modalUsuario'));
  el.querySelector('#btnNuevo').onclick = () => abrirModal(null);
  el.querySelector('#formUsuario').addEventListener('submit', guardar);

  const buscar = () => { estado.busqueda = el.querySelector('#busqueda').value.trim(); estado.pagina = 1; cargar(); };
  el.querySelector('#btnBuscar').onclick = buscar;
  el.querySelector('#busqueda').addEventListener('keydown', (e) => { if (e.key === 'Enter') buscar(); });

  el.querySelector('#filas').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-accion]');
    if (!btn) return;
    const usuario = cache.find((u) => u.id_usuario === parseInt(btn.dataset.id, 10));
    if (!usuario) return;
    if (btn.dataset.accion === 'editar') return abrirModal(usuario);
    if (confirm(`¿${usuario.activo ? 'Desactivar' : 'Activar'} a ${usuario.nombre_completo}?`)) {
      try {
        await servicio.cambiarEstado(usuario.id_usuario, !usuario.activo);
        cargar();
      } catch (ex) { alerta('danger', mensajeError(ex)); }
    }
  });

  cargar();
}
