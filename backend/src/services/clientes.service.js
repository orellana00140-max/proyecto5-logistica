const clienteModel = require('../models/cliente.model');
const AppError = require('../utils/appError');
const { armarPaginado } = require('../utils/paginacion');

// Limpia los datos antes de guardarlos
function normalizar(d) {
  return {
    tipo_documento: d.tipo_documento,
    numero_documento: d.numero_documento.trim().toUpperCase(),
    nombre_completo: d.nombre_completo.trim(),
    telefono: d.telefono.trim(),
    correo: d.correo?.trim() ? d.correo.trim().toLowerCase() : null,
    direccion: d.direccion.trim(),
    ciudad: d.ciudad.trim()
  };
}

async function listar(filtros, { pagina, limite, offset }) {
  const { filas, total } = await clienteModel.listar({ ...filtros, limite, offset });
  return armarPaginado(filas, total, pagina, limite);
}

async function obtener(id) {
  const c = await clienteModel.buscarPorId(id);
  if (!c) throw new AppError('Cliente no encontrado', 404);
  return c;
}

async function crear(datos) {
  const d = normalizar(datos);
  if (await clienteModel.buscarPorDocumento(d.numero_documento)) {
    throw new AppError('Ya existe un cliente con ese número de documento', 409);
  }
  const id = await clienteModel.crear(d);
  return clienteModel.buscarPorId(id);
}

async function actualizar(id, datos) {
  await obtener(id);
  const d = normalizar(datos);
  if (await clienteModel.buscarPorDocumento(d.numero_documento, id)) {
    throw new AppError('Ya existe otro cliente con ese número de documento', 409);
  }
  await clienteModel.actualizar(id, d);
  return clienteModel.buscarPorId(id);
}

async function cambiarEstado(id, activo) {
  await obtener(id);
  if (!activo) {
    const enCurso = await clienteModel.contarEnviosEnCurso(id);
    if (enCurso > 0) {
      throw new AppError(`No se puede desactivar: el cliente tiene ${enCurso} envío(s) en curso`, 409);
    }
  }
  await clienteModel.cambiarEstado(id, activo);
  return clienteModel.buscarPorId(id);
}

module.exports = { listar, obtener, crear, actualizar, cambiarEstado };
