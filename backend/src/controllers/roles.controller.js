const service = require('../services/roles.service');
const { ok } = require('../utils/respuestas');

async function listar(req, res) {
  ok(res, await service.listar());
}

module.exports = { listar };
