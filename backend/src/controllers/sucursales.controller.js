const service = require('../services/sucursales.service');
const { ok, creado } = require('../utils/respuestas');
const { obtenerPaginacion } = require('../utils/paginacion');
const { registrar } = require('../utils/bitacora');

async function listar(req, res) {
  const filtros = {
    busqueda: req.query.busqueda?.trim() || undefined,
    departamento: req.query.departamento || undefined,
    activa: req.query.activa === undefined || req.query.activa === '' ? undefined : req.query.activa === 'true'
  };
  ok(res, await service.listar(filtros, obtenerPaginacion(req.query)));
}

async function obtener(req, res) {
  ok(res, await service.obtener(parseInt(req.params.id, 10)));
}

async function crear(req, res) {
  const s = await service.crear(req.body);
  await registrar(req, 'Sucursales', 'CREAR', `Sucursal creada: ${s.codigo_sucursal} - ${s.nombre}`);
  creado(res, s, 'Sucursal creada correctamente');
}

async function actualizar(req, res) {
  const s = await service.actualizar(parseInt(req.params.id, 10), req.body);
  await registrar(req, 'Sucursales', 'ACTUALIZAR', `Sucursal actualizada: ${s.codigo_sucursal} - ${s.nombre}`);
  ok(res, s, 'Sucursal actualizada');
}

async function cambiarEstado(req, res) {
  const s = await service.cambiarEstado(parseInt(req.params.id, 10), req.body.activa);
  await registrar(req, 'Sucursales', s.activa ? 'ACTIVAR' : 'DESACTIVAR', `Sucursal: ${s.codigo_sucursal}`);
  ok(res, s, s.activa ? 'Sucursal activada' : 'Sucursal desactivada');
}

module.exports = { listar, obtener, crear, actualizar, cambiarEstado };
