// Formato único de respuesta JSON para toda la API:
//   { ok: true,  mensaje, data }
//   { ok: false, mensaje, detalles? }
const ok = (res, data = null, mensaje = 'OK', status = 200) =>
  res.status(status).json({ ok: true, mensaje, data });

const creado = (res, data = null, mensaje = 'Creado correctamente') =>
  ok(res, data, mensaje, 201);

module.exports = { ok, creado };
