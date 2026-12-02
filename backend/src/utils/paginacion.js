// Lee ?pagina=1&limite=10 del query string
function obtenerPaginacion(query, limiteMax = 100) {
  const pagina = Math.max(parseInt(query.pagina, 10) || 1, 1);
  const limite = Math.min(Math.max(parseInt(query.limite, 10) || 10, 1), limiteMax);
  return { pagina, limite, offset: (pagina - 1) * limite };
}

// Respuesta estándar de listados paginados
function armarPaginado(items, total, pagina, limite) {
  return {
    items,
    paginacion: { pagina, limite, total, totalPaginas: Math.ceil(total / limite) || 1 }
  };
}

module.exports = { obtenerPaginacion, armarPaginado };
