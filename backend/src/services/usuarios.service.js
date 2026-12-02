const bcrypt = require('bcrypt');
const usuarioModel = require('../models/usuario.model');
const AppError = require('../utils/appError');
const { armarPaginado } = require('../utils/paginacion');

async function listar(filtros, { pagina, limite, offset }) {
  const { filas, total } = await usuarioModel.listar({ ...filtros, limite, offset });
  return armarPaginado(filas, total, pagina, limite);
}

async function obtener(id) {
  const u = await usuarioModel.buscarPorId(id);
  if (!u) throw new AppError('Usuario no encontrado', 404);
  return u;
}

async function crear(datos) {
  const password_hash = await bcrypt.hash(datos.password, 10);
  const id = await usuarioModel.crear({ ...datos, password_hash });
  return usuarioModel.buscarPorId(id);
}

async function actualizar(id, datos) {
  await obtener(id);
  await usuarioModel.actualizar(id, datos);
  return usuarioModel.buscarPorId(id);
}

async function cambiarEstado(id, activo, idSolicitante) {
  if (id === idSolicitante && !activo) {
    throw new AppError('No puede desactivar su propio usuario', 400);
  }
  await obtener(id);
  await usuarioModel.cambiarEstado(id, activo);
  return usuarioModel.buscarPorId(id);
}

async function restablecerPassword(id, nueva) {
  await obtener(id);
  await usuarioModel.cambiarPassword(id, await bcrypt.hash(nueva, 10));
}

module.exports = { listar, obtener, crear, actualizar, cambiarEstado, restablecerPassword };
