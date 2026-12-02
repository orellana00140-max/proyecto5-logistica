const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const usuarioModel = require('../models/usuario.model');
const AppError = require('../utils/appError');

async function login(correo, password) {
  const u = await usuarioModel.buscarPorCorreoConHash(correo);

  let valido = false;
  if (u) {
    try { valido = await bcrypt.compare(password, u.password_hash); } catch (e) { valido = false; }
  }
  if (!u || !valido) throw new AppError('Correo o contraseña incorrectos', 401);
  if (!u.activo) throw new AppError('Usuario desactivado. Contacte al administrador', 403);

  const token = jwt.sign(
    { id_usuario: u.id_usuario, id_rol: u.id_rol, rol: u.rol, nombre: u.nombre_completo },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return {
    token,
    usuario: {
      id_usuario: u.id_usuario, id_rol: u.id_rol, rol: u.rol,
      nombre_completo: u.nombre_completo, correo: u.correo
    }
  };
}

async function perfil(idUsuario) {
  const u = await usuarioModel.buscarPorId(idUsuario);
  if (!u) throw new AppError('Usuario no encontrado', 404);
  return u;
}

async function cambiarPassword(idUsuario, actual, nueva) {
  const hash = await usuarioModel.obtenerHash(idUsuario);
  let valido = false;
  try { valido = await bcrypt.compare(actual, hash); } catch (e) { valido = false; }
  if (!valido) throw new AppError('La contraseña actual es incorrecta', 400);
  await usuarioModel.cambiarPassword(idUsuario, await bcrypt.hash(nueva, 10));
}

module.exports = { login, perfil, cambiarPassword };
