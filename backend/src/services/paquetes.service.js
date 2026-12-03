
const paqueteModel = require('../models/paquete.model');
const AppError = require('../utils/appError');
const { armarPaginado } = require('../utils/paginacion');

async function listar(filtros, { pagina, limite, offset }) {
  const { filas, total } = await paqueteModel.listar({
    ...filtros,
    limite,
    offset
  });

  return armarPaginado(filas, total, pagina, limite);
}

async function obtener(id) {
  const paquete = await paqueteModel.buscarPorId(id);

  if (!paquete) {
    throw new AppError('Paquete no encontrado', 404);
  }

  return paquete;
}

async function crear(datos) {
  const id = await paqueteModel.crear(datos);
  return paqueteModel.buscarPorId(id);
}

async function actualizar(id, datos) {
  await obtener(id);
  await paqueteModel.actualizar(id, datos);
  return paqueteModel.buscarPorId(id);
}

async function eliminar(id) {
  await obtener(id);
  await paqueteModel.eliminar(id);
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  eliminar
};
