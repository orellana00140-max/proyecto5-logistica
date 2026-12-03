const { conTransaccion } = require('../config/db');
const AppError = require('../utils/appError');
const estadoModel = require('../models/estado.model');
const historialModel = require('../models/historial.model');


async function listarEstados() {
  return estadoModel.listar();
}


async function consultarPorCodigo(codigoTracking) {
  const codigoLimpio = (codigoTracking || '').trim();
  if (!codigoLimpio) {
    throw new AppError('Debe proporcionar un codigo de tracking valido', 400);
  }

  const envio = await historialModel.buscarEnvioPorCodigo(codigoLimpio);
  if (!envio) {
    throw new AppError(`No se encontro ningun envio con el codigo ${codigoLimpio}`, 404);
  }

  
  const [historial, estados] = await Promise.all([
    historialModel.listarPorEnvio(envio.id_envio),
    estadoModel.listar()
  ]);

  
  const siguienteEstado =
    estados.find((e) => e.orden_secuencia === envio.estado_orden + 1) || null;

  return {
    envio,
    historial,
    siguiente_estado: siguienteEstado,
    estados
  };
}


async function actualizarEstado({
  id_envio,
  id_estado,
  id_sucursal = null,
  observacion = null,
  id_usuario_responsable
}) {
  const estadoNuevo = await estadoModel.buscarPorId(id_estado);
  if (!estadoNuevo) {
    throw new AppError('El estado especificado no existe', 404);
  }

  
  return conTransaccion(async (client) => {
    const envio = await historialModel.buscarEnvioPorId(id_envio, client);
    if (!envio) {
      throw new AppError('Envio no encontrado', 404);
    }

    
    const siguienteEsperado = await estadoModel.buscarPorOrden(envio.estado_orden + 1);
    if (!siguienteEsperado) {
      throw new AppError(
        `El envio ${envio.codigo_tracking} ya se encuentra en su estado final (${envio.estado_actual})`,
        400
      );
    }

    // Validacion estricta de secuencia: solo puede pasar al estado inmediatamente siguiente
    if (estadoNuevo.orden_secuencia !== siguienteEsperado.orden_secuencia) {
      throw new AppError(
        `Secuencia de estado invalida. El estado actual es "${envio.estado_actual}" (paso ${envio.estado_orden}); el siguiente estado permitido debe ser "${siguienteEsperado.nombre_estado}" (paso ${siguienteEsperado.orden_secuencia})`,
        400
      );
    }

    
    await historialModel.actualizarEstadoEnvio(envio.id_envio, estadoNuevo.id_estado, client);

    
    const registroHistorial = await historialModel.insertar(
      {
        id_envio: envio.id_envio,
        id_estado: estadoNuevo.id_estado,
        id_sucursal: id_sucursal || null,
        id_usuario_responsable,
        observacion: observacion ? observacion.trim() : null
      },
      client
    );

    return {
      id_envio: envio.id_envio,
      codigo_tracking: envio.codigo_tracking,
      estado_anterior: envio.estado_actual,
      estado_nuevo: estadoNuevo.nombre_estado,
      historial: registroHistorial
    };
  });
}

module.exports = {
  listarEstados,
  consultarPorCodigo,
  actualizarEstado
};