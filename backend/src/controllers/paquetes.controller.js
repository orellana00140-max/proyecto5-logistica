
const service = require('../services/paquetes.service');
const { ok, creado } = require('../utils/respuestas');
const { obtenerPaginacion } = require('../utils/paginacion');
const { registrar } = require('../utils/bitacora');

async function listar(req, res) {
  const filtros = {
    busqueda: req.query.busqueda?.trim() || undefined
  };

  ok(res, await service.listar(filtros, obtenerPaginacion(req.query)));
}

async function obtener(req, res) {
  const id = parseInt(req.params.id, 10);
  ok(res, await service.obtener(id));
}

async function crear(req, res) {
  const paquete = await service.crear(req.body);

  await registrar(
    req,
    'Paquetes',
    'CREAR',
    `Paquete creado: ${paquete.descripcion}`
  );

  creado(res, paquete, 'Paquete creado correctamente');
}

async function actualizar(req, res) {
  const id = parseInt(req.params.id, 10);
  const paquete = await service.actualizar(id, req.body);

  await registrar(
    req,
    'Paquetes',
    'ACTUALIZAR',
    `Paquete actualizado: ${paquete.descripcion}`
  );

  ok(res, paquete, 'Paquete actualizado correctamente');
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar
};
