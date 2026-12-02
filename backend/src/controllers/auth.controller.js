const authService = require('../services/auth.service');
const { ok } = require('../utils/respuestas');
const { registrar } = require('../utils/bitacora');

async function login(req, res) {
  const { correo, password } = req.body;
  const data = await authService.login(correo, password);
  await registrar(req, 'Seguridad', 'LOGIN', `Inicio de sesión: ${correo}`, data.usuario.id_usuario);
  ok(res, data, 'Inicio de sesión exitoso');
}

async function perfil(req, res) {
  ok(res, await authService.perfil(req.usuario.id_usuario));
}

async function cambiarPassword(req, res) {
  await authService.cambiarPassword(req.usuario.id_usuario, req.body.actual, req.body.nueva);
  await registrar(req, 'Seguridad', 'CAMBIO_PASSWORD', 'El usuario cambió su contraseña');
  ok(res, null, 'Contraseña actualizada');
}

module.exports = { login, perfil, cambiarPassword };
