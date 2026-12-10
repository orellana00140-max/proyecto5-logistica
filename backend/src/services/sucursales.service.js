const sucursalModel = require('../models/sucursal.model');
const AppError = require('../utils/appError');
const { armarPaginado } = require('../utils/paginacion');

function normalizar(d) {
  return {
    codigo_sucursal: d.codigo_sucursal.trim().toUpperCase(),
    nombre: d.nombre.trim(),
    ciudad: d.ciudad.trim(),
    departamento: d.departamento,
    direccion: d.direccion.trim(),
    telefono: d.telefono?.trim() || null
  };
}

async function listar(filtros, { pagina, limite, offset }) {
  const { filas, total } = await sucursalModel.listar({ ...filtros, limite, offset });
  return armarPaginado(filas, total, pagina, limite);
}

async function obtener(id) {
  const s = await sucursalModel.buscarPorId(id);
  if (!s) throw new AppError('Sucursal no encontrada', 404);
  return s;
}

async function crear(datos) {
  const d = normalizar(datos);
  if (await sucursalModel.buscarPorCodigo(d.codigo_sucursal)) {
    throw new AppError('Ya existe una sucursal con ese código', 409);
  }
  const id = await sucursalModel.crear(d);
  return sucursalModel.buscarPorId(id);
}

async function actualizar(id, datos) {
  await obtener(id);
  const d = normalizar(datos);
  if (await sucursalModel.buscarPorCodigo(d.codigo_sucursal, id)) {
    throw new AppError('Ya existe otra sucursal con ese código', 409);
  }
  await sucursalModel.actualizar(id, d);
  return sucursalModel.buscarPorId(id);
}

async function cambiarEstado(id, activa) {
  await obtener(id);
  if (!activa) {
    const enCurso = await sucursalModel.contarEnviosEnCurso(id);
    if (enCurso > 0) {
      throw new AppError(`No se puede desactivar: la sucursal tiene ${enCurso} envío(s) en curso`, 409);
    }
  }
  await sucursalModel.cambiarEstado(id, activa);
  return sucursalModel.buscarPorId(id);
}

module.exports = { listar, obtener, crear, actualizar, cambiarEstado };
