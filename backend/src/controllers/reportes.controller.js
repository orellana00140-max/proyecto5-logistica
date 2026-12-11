const service = require('../services/reportes.service');
const exportar = require('../services/exportar.service');
const { ok } = require('../utils/respuestas');
const { registrar } = require('../utils/bitacora');

const filtrosDe = (req) => ({
  desde: req.query.desde,
  hasta: req.query.hasta,
  estado: parseInt(req.query.estado, 10) || undefined
});

async function generar(req, res) {
  const reporte = await service.generar(req.params.tipo, filtrosDe(req));
  await registrar(req, 'Reportes', 'GENERAR', `Reporte: ${req.params.tipo}`);
  ok(res, reporte);
}

async function exportarReporte(req, res) {
  const reporte = await service.generar(req.params.tipo, filtrosDe(req));
  const esExcel = req.query.formato === 'excel';
  const buffer = esExcel ? await exportar.reporteExcel(reporte) : await exportar.reportePdf(reporte);
  await registrar(req, 'Reportes', 'EXPORTAR', `Reporte ${req.params.tipo} (${esExcel ? 'Excel' : 'PDF'})`);
  res.setHeader('Content-Type', esExcel
    ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'application/pdf');
  res.setHeader('Content-Disposition',
    `attachment; filename="reporte-${req.params.tipo}.${esExcel ? 'xlsx' : 'pdf'}"`);
  res.send(Buffer.from(buffer));
}

module.exports = { generar, exportarReporte };
