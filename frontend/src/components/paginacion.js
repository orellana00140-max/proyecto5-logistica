// Componente reutilizable: barra de paginación.
// Recibe el objeto "paginacion" que devuelve la API: { pagina, limite, total, totalPaginas }
//
// Uso:
//   renderPaginacion(el.querySelector('#paginacion'), paginacion, {
//     etiqueta: 'clientes',
//     onCambiar: (nuevaPagina) => { estado.pagina = nuevaPagina; cargar(); }
//   });

export function renderPaginacion(contenedor, paginacion, { onCambiar, etiqueta = 'registros' } = {}) {
  const { pagina, totalPaginas, total } = paginacion;

  contenedor.className = 'd-flex justify-content-between align-items-center mt-3';
  contenedor.innerHTML = `
    <span class="text-muted">Página ${pagina} de ${totalPaginas} (${total} ${etiqueta})</span>
    <div class="btn-group">
      <button type="button" class="btn btn-sm btn-outline-secondary" data-pag="${pagina - 1}" ${pagina <= 1 ? 'disabled' : ''}>Anterior</button>
      <button type="button" class="btn btn-sm btn-outline-secondary" data-pag="${pagina + 1}" ${pagina >= totalPaginas ? 'disabled' : ''}>Siguiente</button>
    </div>`;

  contenedor.onclick = (e) => {
    const btn = e.target.closest('button[data-pag]');
    if (!btn || btn.disabled || !onCambiar) return;
    onCambiar(parseInt(btn.dataset.pag, 10));
  };
}
