const { query } = require('../config/db');

async function resumen() {
  const [kpis, porEstado, porDia, ingresosMes, recientes] = await Promise.all([
    query(`SELECT
       (SELECT COUNT(*)::int FROM envios) AS total_envios,
       (SELECT COUNT(*)::int FROM envios WHERE fecha_creacion::date = CURRENT_DATE) AS envios_hoy,
       (SELECT COUNT(*)::int FROM envios e JOIN estados s ON s.id_estado = e.id_estado_actual
          WHERE s.orden_secuencia = 5) AS entregados,
       (SELECT COUNT(*)::int FROM envios e JOIN estados s ON s.id_estado = e.id_estado_actual
          WHERE s.orden_secuencia < 5) AS en_proceso,
       (SELECT COUNT(*)::int FROM clientes WHERE activo) AS clientes_activos,
       (SELECT COALESCE(SUM(total), 0) FROM facturas WHERE estado_pago = 'Pagada') AS ingresos,
       (SELECT COALESCE(SUM(total), 0) FROM facturas WHERE estado_pago = 'Pendiente') AS por_cobrar,
       (SELECT COUNT(*)::int FROM envios e
          WHERE NOT EXISTS (SELECT 1 FROM facturas f WHERE f.id_envio = e.id_envio)) AS sin_facturar`),
    query(`SELECT s.nombre_estado AS estado, COUNT(e.id_envio)::int AS cantidad
           FROM estados s LEFT JOIN envios e ON e.id_estado_actual = s.id_estado
           GROUP BY s.id_estado, s.orden_secuencia ORDER BY s.orden_secuencia`),
    query(`SELECT to_char(d::date, 'DD/MM') AS dia, COUNT(e.id_envio)::int AS cantidad
           FROM generate_series(CURRENT_DATE - 6, CURRENT_DATE, interval '1 day') d
           LEFT JOIN envios e ON e.fecha_creacion::date = d::date
           GROUP BY d ORDER BY d`),
    query(`SELECT to_char(m, 'YYYY-MM') AS mes, COALESCE(SUM(f.total), 0) AS total
           FROM generate_series(date_trunc('month', CURRENT_DATE) - interval '5 months',
                                date_trunc('month', CURRENT_DATE), interval '1 month') m
           LEFT JOIN facturas f ON date_trunc('month', f.fecha_emision) = m AND f.estado_pago = 'Pagada'
           GROUP BY m ORDER BY m`),
    query(`SELECT e.codigo_tracking, rem.nombre_completo AS remitente,
                  dest.nombre_completo AS destinatario, s.nombre_estado AS estado, e.costo_envio
           FROM envios e
           JOIN estados s ON s.id_estado = e.id_estado_actual
           JOIN clientes rem ON rem.id_cliente = e.id_remitente
           JOIN clientes dest ON dest.id_cliente = e.id_destinatario
           ORDER BY e.id_envio DESC LIMIT 5`)
  ]);

  return {
    kpis: kpis.rows[0],
    envios_por_estado: porEstado.rows,
    envios_ultimos_dias: porDia.rows,
    ingresos_mensuales: ingresosMes.rows,
    envios_recientes: recientes.rows
  };
}

module.exports = { resumen };
