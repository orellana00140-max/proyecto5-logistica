const service = require('../services/tracking.service');
const { ok } = require('../utils/respuestas');
const bitacora = require('../utils/bitacora');

// GET /api/tracking/estados - Devuelve el catalogo de los 5 estados ordenados
async function listarEstados(req, res) {
  const estados = await service.listarEstados();
  ok(res, estados);
}


async function consultarPorCodigo(req, res) {
  const resultado = await service.consultarPorCodigo(req.params.codigo);
  ok(res, resultado);
}


async function actualizarEstado(req, res) {
  const id_envio = Number(req.params.idEnvio || req.body.id_envio);
  const id_estado = Number(req.body.id_estado);
  const id_sucursal = req.body.id_sucursal ? Number(req.body.id_sucursal) : null;
  const observacion = req.body.observacion || null;

  
  const resultado = await service.actualizarEstado({
    id_envio,
    id_estado,
    id_sucursal,
    observacion,
    id_usuario_responsable: req.usuario.id_usuario
  });

  
  await bitacora.registrar(
    req,
    'Tracking',
    'ACTUALIZAR_ESTADO',
    `Envio ${resultado.codigo_tracking} paso de "${resultado.estado_anterior}" a "${resultado.estado_nuevo}"`
  );

  ok(res, resultado, 'Estado de envio actualizado correctamente');
}

module.exports = {
  listarEstados,
  consultarPorCodigo,
  actualizarEstado
};