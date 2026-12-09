const service = require('../services/envios.service');
const { ok, creado } = require('../utils/respuestas');
const { obtenerPaginacion } = require('../utils/paginacion');
const { registrar } = require('../utils/bitacora');

async function listar(req, res) {
  const filtros = {
    busqueda: req.query.busqueda?.trim() || undefined,
    idEstado: parseInt(req.query.estado, 10) || undefined
  };
  ok(res, await service.listar(filtros, obtenerPaginacion(req.query)));
}

async function obtener(req, res) {
  ok(res, await service.obtener(parseInt(req.params.id, 10)));
}

async function catalogos(req, res) {
  ok(res, await service.catalogos());
}

async function crear(req, res) {
  const envio = await service.crear(req.body, req.usuario.id_usuario);
  await registrar(req, 'Envios', 'CREAR', `Envío creado: ${envio.codigo_tracking}`);
  creado(res, envio, `Envío ${envio.codigo_tracking} registrado`);
}

module.exports = { listar, obtener, catalogos, crear };
