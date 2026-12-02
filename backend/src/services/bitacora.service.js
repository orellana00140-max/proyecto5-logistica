const bitacoraModel = require('../models/bitacora.model');
const { armarPaginado } = require('../utils/paginacion');

async function listar(filtros, { pagina, limite, offset }) {
  const { filas, total } = await bitacoraModel.listar({ ...filtros, limite, offset });
  return armarPaginado(filas, total, pagina, limite);
}

module.exports = { listar };
