const { conTransaccion } = require('../config/db');
const envioModel = require('../models/envio.model');
const historialModel = require('../models/historial.model');
const AppError = require('../utils/appError');
const { armarPaginado } = require('../utils/paginacion');

// TRK-AAAA-#####
const generarCodigo = (anio, numero) => `TRK-${anio}-${String(numero).padStart(5, '0')}`;

// precio base + precio por cada kg que pase del inicio del rango (2.01 -> 2, 10.01 -> 10)
function calcularCosto(peso, tarifa) {
  const kgExtra = Math.max(peso - Math.floor(Number(tarifa.peso_min_kg)), 0);
  const costo = Number(tarifa.precio_base) + kgExtra * Number(tarifa.precio_kg_extra);
  return Math.round(costo * 100) / 100;
}

async function listar(filtros, { pagina, limite, offset }) {
  const { filas, total } = await envioModel.listar({ ...filtros, limite, offset });
  return armarPaginado(filas, total, pagina, limite);
}

async function obtener(id) {
  const envio = await envioModel.buscarPorId(id);
  if (!envio) throw new AppError('Envío no encontrado', 404);
  return envio;
}

const catalogos = () => envioModel.catalogos();

// Crea el envío y su primer registro de historial en una sola transacción
async function crear(datos, idUsuario) {
  if (datos.id_remitente === datos.id_destinatario) {
    throw new AppError('El remitente y el destinatario deben ser distintos', 400);
  }

  const id = await conTransaccion(async (client) => {
    const ref = await envioModel.validarReferencias(datos, client);
    if (!ref.remitente) throw new AppError('El remitente no existe o está inactivo', 400);
    if (!ref.destinatario) throw new AppError('El destinatario no existe o está inactivo', 400);
    if (!ref.origen) throw new AppError('La sucursal de origen no existe o está inactiva', 400);
    if (!ref.destino) throw new AppError('La sucursal de destino no existe o está inactiva', 400);
    if (ref.paquete_usado) throw new AppError('Ese paquete ya tiene un envío registrado', 409);

    const peso = await envioModel.pesoPaquete(datos.id_paquete, client);
    if (peso === null) throw new AppError('Paquete no encontrado', 404);

    const tarifa = await envioModel.tarifaPorPeso(peso, client);
    if (!tarifa) throw new AppError(`No hay una tarifa activa para un peso de ${peso} kg`, 400);

    const { anio, numero } = await envioModel.siguienteCorrelativo(client);
    const idEstado = await envioModel.estadoInicial(client);

    const idEnvio = await envioModel.crear({
      ...datos,
      codigo_tracking: generarCodigo(anio, numero),
      id_tarifa: tarifa.id_tarifa,
      costo_envio: calcularCosto(peso, tarifa),
      id_estado_actual: idEstado,
      id_usuario_registro: idUsuario
    }, client);

    await historialModel.insertar({
      id_envio: idEnvio,
      id_estado: idEstado,
      id_sucursal: datos.id_sucursal_origen,
      id_usuario_responsable: idUsuario,
      observacion: 'Envío registrado en el sistema'
    }, client);

    return idEnvio;
  });

  return obtener(id);
}

module.exports = { listar, obtener, catalogos, crear, generarCodigo, calcularCosto };
