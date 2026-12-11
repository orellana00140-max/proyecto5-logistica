const { conTransaccion } = require('../config/db');
const facturaModel = require('../models/factura.model');
const AppError = require('../utils/appError');
const { armarPaginado } = require('../utils/paginacion');

const TASA_ISV = 0.15; // ISV 15 %
const redondear = (n) => Math.round(n * 100) / 100;

// FAC-AAAA-#####
const generarNumero = (anio, numero) => `FAC-${anio}-${String(numero).padStart(5, '0')}`;

function calcularTotales(subtotal) {
  const sub = redondear(Number(subtotal));
  const impuesto = redondear(sub * TASA_ISV);
  return { subtotal: sub, impuesto, total: redondear(sub + impuesto) };
}

async function listar(filtros, { pagina, limite, offset }) {
  const { filas, total } = await facturaModel.listar({ ...filtros, limite, offset });
  return armarPaginado(filas, total, pagina, limite);
}

async function obtener(id) {
  const factura = await facturaModel.buscarPorId(id);
  if (!factura) throw new AppError('Factura no encontrada', 404);
  return factura;
}

const enviosPendientes = () => facturaModel.enviosSinFactura();

async function crear(datos) {
  const id = await conTransaccion(async (client) => {
    const envio = await facturaModel.envioParaFacturar(datos.id_envio, client);
    if (!envio) throw new AppError('Envío no encontrado', 404);
    if (envio.facturado) throw new AppError('Ese envío ya tiene una factura', 409);

    // Solo se puede facturar al remitente o al destinatario del envío
    if (![envio.id_remitente, envio.id_destinatario].includes(datos.id_cliente_facturar)) {
      throw new AppError('El cliente a facturar debe ser el remitente o el destinatario del envío', 400);
    }

    const { anio, numero } = await facturaModel.siguienteCorrelativo(client);
    return facturaModel.crear({
      ...datos,
      numero_factura: generarNumero(anio, numero),
      ...calcularTotales(envio.costo_envio)
    }, client);
  });

  return obtener(id);
}

// Pendiente -> Pagada | Anulada ; Pagada -> Anulada ; Anulada es final
const TRANSICIONES = {
  Pendiente: ['Pagada', 'Anulada'],
  Pagada: ['Anulada'],
  Anulada: []
};

async function cambiarEstado(id, nuevoEstado) {
  const factura = await obtener(id);
  if (!TRANSICIONES[factura.estado_pago].includes(nuevoEstado)) {
    throw new AppError(`No se puede cambiar una factura de ${factura.estado_pago} a ${nuevoEstado}`, 400);
  }
  await facturaModel.actualizarEstadoPago(id, nuevoEstado);
  return obtener(id);
}

module.exports = { listar, obtener, enviosPendientes, crear, cambiarEstado, calcularTotales, generarNumero };
