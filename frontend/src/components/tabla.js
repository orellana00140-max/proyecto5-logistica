// Componente reutilizable: tabla con botones de acción.
// Lo usan Clientes, Sucursales y cualquier otro módulo que necesite un listado.
//
// Uso:
//   renderTabla(el.querySelector('#tabla'), {
//     columnas: [
//       { titulo: 'Nombre', campo: 'nombre_completo' },
//       { titulo: 'Estado', render: (f) => badgeEstado(f.activo) }   // render devuelve HTML (escápelo usted)
//     ],
//     filas: items,
//     idCampo: 'id_cliente',
//     acciones: [
//       { accion: 'editar', texto: 'Editar', clase: 'btn-outline-primary' },
//       { accion: 'estado', texto: (f) => (f.activo ? 'Desactivar' : 'Activar'), clase: 'btn-outline-warning', visible: (f) => true }
//     ],
//     onAccion: (accion, fila) => { ... }
//   });
import { escapeHTML } from '../utils/escapeHTML.js';

export function badgeEstado(activo, textoActivo = 'Activo', textoInactivo = 'Inactivo') {
  return `<span class="badge ${activo ? 'bg-success' : 'bg-secondary'}">${activo ? textoActivo : textoInactivo}</span>`;
}

export function renderTabla(contenedor, opciones) {
  const {
    columnas,
    filas = [],
    idCampo = 'id',
    acciones = [],
    onAccion,
    mensajeVacio = 'Sin resultados'
  } = opciones;

  const hayAcciones = acciones.length > 0;
  const totalColumnas = columnas.length + (hayAcciones ? 1 : 0);

  const celda = (col, fila) => (col.render ? col.render(fila) : escapeHTML(fila[col.campo]));

  const botones = (fila) => acciones
    .filter((a) => !a.visible || a.visible(fila))
    .map((a) => {
      const texto = typeof a.texto === 'function' ? a.texto(fila) : a.texto;
      const clase = typeof a.clase === 'function' ? a.clase(fila) : (a.clase || 'btn-outline-primary');
      return `<button type="button" class="btn btn-sm ${clase}" data-accion="${escapeHTML(a.accion)}" data-id="${escapeHTML(fila[idCampo])}">${escapeHTML(texto)}</button>`;
    })
    .join(' ');

  contenedor.innerHTML = `
    <div class="table-responsive bg-white rounded shadow-sm">
      <table class="table table-striped table-hover align-middle mb-0">
        <thead>
          <tr>
            ${columnas.map((c) => `<th class="${c.clase || ''}">${escapeHTML(c.titulo)}</th>`).join('')}
            ${hayAcciones ? '<th></th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${filas.length
            ? filas.map((f) => `
              <tr>
                ${columnas.map((c) => `<td class="${c.clase || ''}">${celda(c, f)}</td>`).join('')}
                ${hayAcciones ? `<td class="text-end text-nowrap">${botones(f)}</td>` : ''}
              </tr>`).join('')
            : `<tr><td colspan="${totalColumnas}" class="text-center text-muted py-4">${escapeHTML(mensajeVacio)}</td></tr>`}
        </tbody>
      </table>
    </div>`;

  // Se asigna con onclick (no addEventListener) para no duplicar el evento en cada render
  contenedor.onclick = (e) => {
    const btn = e.target.closest('button[data-accion]');
    if (!btn || !onAccion) return;
    const fila = filas.find((f) => String(f[idCampo]) === btn.dataset.id);
    if (fila) onAccion(btn.dataset.accion, fila);
  };
}
