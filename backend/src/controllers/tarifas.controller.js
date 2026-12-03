
const service = require('../services/tarifas.service');
const { ok, creado } = require('../utils/respuestas');
const { obtenerPaginacion } = require('../utils/paginacion');
const { registrar } = require('../utils/bitacora');

async function listar(req, res) {
  const filtros = {
    busqueda: req.query.busqueda?.trim() || undefined,
    activa: req.query.activa === undefined
      ? undefined
      : req.query.activa === 'true'
  };

  ok(res, await service.listar(filtros, obtenerPaginacion(req.query)));
}

async function obtener(req, res) {
  const id = parseInt(req.params.id, 10);
  ok(res, await service.obtener(id));
}

async function crear(req, res) {
  const tarifa = await service.crear(req.body);

  await registrar(
    req,
    'Tarifas',
    'CREAR',
    `Tarifa creada: ${tarifa.nombre_tarifa}`
  );

  creado(res, tarifa, 'Tarifa creada correctamente');
}

async function actualizar(req, res) {
  const id = parseInt(req.params.id, 10);
  const tarifa = await service.actualizar(id, req.body);

  await registrar(
    req,
    'Tarifas',
    'ACTUALIZAR',
    `Tarifa actualizada: ${tarifa.nombre_tarifa}`
  );

  ok(res, tarifa, 'Tarifa actualizada correctamente');
}

async function cambiarEstado(req, res) {
  const id = parseInt(req.params.id, 10);
  const tarifa = await service.cambiarEstado(id, req.body.activa);

  await registrar(
    req,
    'Tarifas',
    tarifa.activa ? 'ACTIVAR' : 'DESACTIVAR',
    `Tarifa: ${tarifa.nombre_tarifa}`
  );

  ok(
    res,
    tarifa,
    tarifa.activa ? 'Tarifa activada' : 'Tarifa desactivada'
  );
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  cambiarEstado
};
