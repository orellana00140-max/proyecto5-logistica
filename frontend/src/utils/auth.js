export const ROLES = {
  ADMIN: 'Administrador',
  OPERADOR: 'Operador',
  CLIENTE: 'Cliente'
};

const KEY_TOKEN = 'token';
const KEY_USUARIO = 'usuario';

export function guardarSesion(token, usuario) {
  localStorage.setItem(KEY_TOKEN, token);
  localStorage.setItem(KEY_USUARIO, JSON.stringify(usuario));
}

export const obtenerToken = () => localStorage.getItem(KEY_TOKEN);

export function obtenerUsuario() {
  try {
    return JSON.parse(localStorage.getItem(KEY_USUARIO));
  } catch (e) {
    return null;
  }
}

export const estaAutenticado = () => Boolean(obtenerToken() && obtenerUsuario());

export function cerrarSesion() {
  localStorage.removeItem(KEY_TOKEN);
  localStorage.removeItem(KEY_USUARIO);
}

export function tieneRol(...roles) {
  const u = obtenerUsuario();
  return Boolean(u && roles.includes(u.rol));
}
