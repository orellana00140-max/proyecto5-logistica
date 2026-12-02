const service = require('../services/bitacora.service');
const { ok } = require('../utils/respuestas');
const { obtenerPaginacion } = require('../utils/paginacion');

async function listar(req, res) {
  const filtros = {
    modulo: req.query.modulo || undefined,
    id_usuario: req.query.id_usuario ? parseInt(req.query.id_usuario, 10) : undefined,
    desde: req.query.desde || undefined,
    hasta: req.query.hasta || undefined
  };
  ok(res, await service.listar(filtros, obtenerPaginacion(req.query)));
}

module.exports = { listar };
