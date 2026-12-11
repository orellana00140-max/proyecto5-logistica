const service = require('../services/facturas.service');
const { ok, creado } = require('../utils/respuestas');
const { obtenerPaginacion } = require('../utils/paginacion');
const exportar = require('../services/exportar.service');
const { registrar } = require('../utils/bitacora');

async function listar(req, res) {
  const filtros = {
    busqueda: req.query.busqueda?.trim() || undefined,
    estadoPago: req.query.estado_pago || undefined
  };
  ok(res, await service.listar(filtros, obtenerPaginacion(req.query)));
}

async function obtener(req, res) {
  ok(res, await service.obtener(parseInt(req.params.id, 10)));
}

async function pendientes(req, res) {
  ok(res, await service.enviosPendientes());
}

async function crear(req, res) {
  const factura = await service.crear(req.body);
  await registrar(req, 'Facturas', 'CREAR', `Factura emitida: ${factura.numero_factura}`);
  creado(res, factura, `Factura ${factura.numero_factura} emitida`);
}

async function cambiarEstado(req, res) {
  const factura = await service.cambiarEstado(parseInt(req.params.id, 10), req.body.estado_pago);
  await registrar(req, 'Facturas', 'ESTADO', `Factura ${factura.numero_factura} -> ${factura.estado_pago}`);
  ok(res, factura, `Factura marcada como ${factura.estado_pago}`);
}

async function pdf(req, res) {
  const factura = await service.obtener(parseInt(req.params.id, 10));
  const buffer = await exportar.facturaPdf(factura);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${factura.numero_factura}.pdf"`);
  res.send(buffer);
}

module.exports = { pdf, listar, obtener, pendientes, crear, cambiarEstado };
