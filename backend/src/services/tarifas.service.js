
const tarifaModel = require('../models/tarifa.model');
const AppError = require('../utils/appError');
const { armarPaginado } = require('../utils/paginacion');

async function listar(filtros, { pagina, limite, offset }) {
  const { filas, total } = await tarifaModel.listar({
    ...filtros,
    limite,
    offset
  });

  return armarPaginado(filas, total, pagina, limite);
}

async function obtener(id) {
  const tarifa = await tarifaModel.buscarPorId(id);

  if (!tarifa) {
    throw new AppError('Tarifa no encontrada', 404);
  }

  return tarifa;
}

async function crear(datos) {
  const id = await tarifaModel.crear(datos);
  return tarifaModel.buscarPorId(id);
}

async function actualizar(id, datos) {
  await obtener(id);
  await tarifaModel.actualizar(id, datos);
  return tarifaModel.buscarPorId(id);
}

async function cambiarEstado(id, activa) {
  await obtener(id);
  await tarifaModel.cambiarEstado(id, activa);
  return tarifaModel.buscarPorId(id);
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  cambiarEstado
};
