const service = require('../services/usuarios.service');
const { ok, creado } = require('../utils/respuestas');
const { obtenerPaginacion } = require('../utils/paginacion');
const { registrar } = require('../utils/bitacora');

async function listar(req, res) {
  const filtros = {
    busqueda: req.query.busqueda?.trim() || undefined,
    id_rol: req.query.id_rol ? parseInt(req.query.id_rol, 10) : undefined,
    activo: req.query.activo === undefined ? undefined : req.query.activo === 'true'
  };
  ok(res, await service.listar(filtros, obtenerPaginacion(req.query)));
}

async function obtener(req, res) {
  ok(res, await service.obtener(parseInt(req.params.id, 10)));
}

async function crear(req, res) {
  const u = await service.crear(req.body);
  await registrar(req, 'Usuarios', 'CREAR', `Usuario creado: ${u.correo}`);
  creado(res, u, 'Usuario creado correctamente');
}

async function actualizar(req, res) {
  const u = await service.actualizar(parseInt(req.params.id, 10), req.body);
  await registrar(req, 'Usuarios', 'ACTUALIZAR', `Usuario actualizado: ${u.correo}`);
  ok(res, u, 'Usuario actualizado');
}

async function cambiarEstado(req, res) {
  const u = await service.cambiarEstado(parseInt(req.params.id, 10), req.body.activo, req.usuario.id_usuario);
  await registrar(req, 'Usuarios', u.activo ? 'ACTIVAR' : 'DESACTIVAR', `Usuario: ${u.correo}`);
  ok(res, u, u.activo ? 'Usuario activado' : 'Usuario desactivado');
}

async function restablecerPassword(req, res) {
  const id = parseInt(req.params.id, 10);
  await service.restablecerPassword(id, req.body.password);
  await registrar(req, 'Usuarios', 'RESET_PASSWORD', `Contraseña restablecida al usuario id ${id}`);
  ok(res, null, 'Contraseña restablecida');
}

module.exports = { listar, obtener, crear, actualizar, cambiarEstado, restablecerPassword };
