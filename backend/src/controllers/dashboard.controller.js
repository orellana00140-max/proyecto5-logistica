const service = require('../services/dashboard.service');
const { ok } = require('../utils/respuestas');

async function resumen(req, res) {
  ok(res, await service.resumen());
}

module.exports = { resumen };
