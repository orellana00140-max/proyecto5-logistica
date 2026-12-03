const service = require('../services/clientes.service');
const { ok, creado } = require('../utils/respuestas');
const { obtenerPaginacion } = require('../utils/paginacion');
const { registrar } = require('../utils/bitacora');

async function listar(req, res) {
  const filtros = {
    busqueda: req.query.busqueda?.trim() || undefined,
    tipo_documento: req.query.tipo_documento || undefined,
    activo: req.query.activo === undefined || req.query.activo === '' ? undefined : req.query.activo === 'true'
  };
  ok(res, await service.listar(filtros, obtenerPaginacion(req.query)));
}

async function obtener(req, res) {
  ok(res, await service.obtener(parseInt(req.params.id, 10)));
}

async function crear(req, res) {
  const c = await service.crear(req.body);
  await registrar(req, 'Clientes', 'CREAR', `Cliente creado: ${c.nombre_completo} (${c.numero_documento})`);
  creado(res, c, 'Cliente creado correctamente');
}

async function actualizar(req, res) {
  const c = await service.actualizar(parseInt(req.params.id, 10), req.body);
  await registrar(req, 'Clientes', 'ACTUALIZAR', `Cliente actualizado: ${c.nombre_completo} (${c.numero_documento})`);
  ok(res, c, 'Cliente actualizado');
}

async function cambiarEstado(req, res) {
  const c = await service.cambiarEstado(parseInt(req.params.id, 10), req.body.activo);
  await registrar(req, 'Clientes', c.activo ? 'ACTIVAR' : 'DESACTIVAR', `Cliente: ${c.nombre_completo}`);
  ok(res, c, c.activo ? 'Cliente activado' : 'Cliente desactivado');
}

module.exports = { listar, obtener, crear, actualizar, cambiarEstado };
