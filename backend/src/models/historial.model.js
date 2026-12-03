const { query } = require('../config/db');


const ejecutar = (client, texto, params) =>
  client ? client.query(texto, params) : query(texto, params);


async function buscarEnvioPorCodigo(codigoTracking, client = null) {
  const { rows } = await ejecutar(
    client,
    `SELECT
       e.id_envio,
       e.codigo_tracking,
       e.direccion_entrega,
       e.costo_envio,
       e.fecha_creacion,
       e.fecha_estimada_entrega,
       e.id_estado_actual,
       est.orden_secuencia AS estado_orden,
       est.nombre_estado AS estado_actual,
       est.descripcion AS estado_descripcion,
       rem.nombre_completo AS remitente,
       dest.nombre_completo AS destinatario,
       so.nombre AS sucursal_origen,
       so.ciudad AS ciudad_origen,
       sd.nombre AS sucursal_destino,
       sd.ciudad AS ciudad_destino,
       p.descripcion AS paquete_descripcion,
       p.peso_kg,
       p.fragil
     FROM envios e
     INNER JOIN estados est ON est.id_estado = e.id_estado_actual
     INNER JOIN clientes rem ON rem.id_cliente = e.id_remitente
     INNER JOIN clientes dest ON dest.id_cliente = e.id_destinatario
     INNER JOIN sucursales so ON so.id_sucursal = e.id_sucursal_origen
     INNER JOIN sucursales sd ON sd.id_sucursal = e.id_sucursal_destino
     INNER JOIN paquetes p ON p.id_paquete = e.id_paquete
     WHERE UPPER(e.codigo_tracking) = UPPER($1)`,
    [codigoTracking]
  );
  return rows[0] || null;
}


async function buscarEnvioPorId(idEnvio, client = null) {
  const { rows } = await ejecutar(
    client,
    `SELECT
       e.id_envio,
       e.codigo_tracking,
       e.id_estado_actual,
       est.orden_secuencia AS estado_orden,
       est.nombre_estado AS estado_actual
     FROM envios e
     INNER JOIN estados est ON est.id_estado = e.id_estado_actual
     WHERE e.id_envio = $1`,
    [idEnvio]
  );
  return rows[0] || null;
}


async function listarPorEnvio(idEnvio) {
  const { rows } = await query(
    `SELECT
       h.id_historial,
       h.id_envio,
       h.id_estado,
       est.orden_secuencia,
       est.nombre_estado,
       h.id_sucursal,
       s.nombre AS sucursal_nombre,
       s.ciudad AS sucursal_ciudad,
       h.id_usuario_responsable,
       u.nombre_completo AS usuario_responsable,
       h.observacion,
       h.fecha_hora
     FROM historial_tracking h
     INNER JOIN estados est ON est.id_estado = h.id_estado
     LEFT JOIN sucursales s ON s.id_sucursal = h.id_sucursal
     INNER JOIN usuarios u ON u.id_usuario = h.id_usuario_responsable
     WHERE h.id_envio = $1
     ORDER BY h.fecha_hora ASC, h.id_historial ASC`,
    [idEnvio]
  );
  return rows;
}


async function insertar(
  { id_envio, id_estado, id_sucursal = null, id_usuario_responsable, observacion = null },
  client = null
) {
  const { rows } = await ejecutar(
    client,
    `INSERT INTO historial_tracking
       (id_envio, id_estado, id_sucursal, id_usuario_responsable, observacion)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [id_envio, id_estado, id_sucursal, id_usuario_responsable, observacion]
  );
  return rows[0];
}


async function actualizarEstadoEnvio(idEnvio, idEstadoNuevo, client = null) {
  const { rows } = await ejecutar(
    client,
    `UPDATE envios
     SET id_estado_actual = $1
     WHERE id_envio = $2
     RETURNING id_envio, codigo_tracking, id_estado_actual`,
    [idEstadoNuevo, idEnvio]
  );
  return rows[0] || null;
}

module.exports = {
  buscarEnvioPorCodigo,
  buscarEnvioPorId,
  listarPorEnvio,
  insertar,
  actualizarEstadoEnvio
};