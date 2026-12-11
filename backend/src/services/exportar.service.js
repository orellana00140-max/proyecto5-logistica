const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

// Excel de un reporte { titulo, columnas, filas, resumen }
async function reporteExcel(reporte) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Reporte');
  ws.addRow([reporte.titulo]).font = { bold: true, size: 14 };
  ws.addRow([]);
  const cab = ws.addRow(reporte.columnas.map((c) => c.titulo));
  cab.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  cab.eachCell((c) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4A3222' } }; });
  reporte.filas.forEach((f) => ws.addRow(reporte.columnas.map((c) => f[c.campo])));
  ws.addRow([]);
  reporte.resumen.forEach((r) => { ws.addRow([r.etiqueta, r.valor]).font = { bold: true }; });
  ws.columns.forEach((col) => { col.width = 22; });
  return wb.xlsx.writeBuffer();
}

function aBuffer(doc) {
  return new Promise((resolve) => {
    const partes = [];
    doc.on('data', (p) => partes.push(p));
    doc.on('end', () => resolve(Buffer.concat(partes)));
    doc.end();
  });
}

// PDF (horizontal) de un reporte
function reportePdf(reporte) {
  const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
  doc.fontSize(16).text(reporte.titulo).moveDown(0.3);
  doc.fontSize(9).fillColor('#555').text(`Generado: ${new Date().toLocaleString('es-HN')}`).fillColor('#000').moveDown();

  const ancho = (doc.page.width - 60) / reporte.columnas.length;
  const fila = (valores, negrita) => {
    if (doc.y > doc.page.height - 60) doc.addPage();
    const y = doc.y;
    doc.font(negrita ? 'Helvetica-Bold' : 'Helvetica').fontSize(8);
    valores.forEach((v, i) => doc.text(String(v ?? ''), 30 + i * ancho, y, { width: ancho - 4, height: 22, ellipsis: true }));
    doc.y = y + 20;
  };
  fila(reporte.columnas.map((c) => c.titulo), true);
  reporte.filas.forEach((f) => fila(reporte.columnas.map((c) => f[c.campo]), false));
  doc.moveDown().font('Helvetica-Bold').fontSize(10);
  reporte.resumen.forEach((r) => doc.text(`${r.etiqueta}: ${r.valor}`, 30));
  return aBuffer(doc);
}

// PDF de una factura
function facturaPdf(f) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  const L = (n) => `L. ${Number(n).toFixed(2)}`;
  doc.fontSize(20).text('Logística y Paquetería', { align: 'center' });
  doc.fontSize(12).text(`Factura ${f.numero_factura}`, { align: 'center' }).moveDown(2);
  doc.fontSize(11)
    .text(`Fecha de emisión: ${new Date(f.fecha_emision).toLocaleString('es-HN')}`)
    .text(`Cliente: ${f.cliente}`)
    .text(`Documento: ${f.numero_documento}`)
    .text(`Dirección: ${f.cliente_direccion}`)
    .text(`Envío: ${f.codigo_tracking}`)
    .text(`Método de pago: ${f.metodo_pago}`)
    .text(`Estado: ${f.estado_pago}`)
    .moveDown(2);
  doc.text(`Subtotal: ${L(f.subtotal)}`, { align: 'right' })
    .text(`ISV (15 %): ${L(f.impuesto)}`, { align: 'right' })
    .font('Helvetica-Bold').fontSize(14).text(`Total: ${L(f.total)}`, { align: 'right' });
  return aBuffer(doc);
}

module.exports = { reporteExcel, reportePdf, facturaPdf };
