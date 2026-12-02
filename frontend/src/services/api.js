import axios from 'axios';
import { obtenerToken, cerrarSesion } from '../utils/auth.js';

// Todos los servicios usan esta instancia. Agrega el token solo y maneja sesión vencida.
// En desarrollo, Vite redirige /api -> http://localhost:3000 (ver vite.config.js)
const api = axios.create({ baseURL: '/api', timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = obtenerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (error.response?.status === 401 && !location.hash.startsWith('#/login')) {
      cerrarSesion();
      location.hash = '#/login';
    }
    return Promise.reject(error);
  }
);

// Convierte cualquier error de axios en un texto para mostrar al usuario
export function mensajeError(error) {
  const d = error.response?.data;
  if (d?.detalles?.length) return d.detalles.map((x) => x.mensaje).join('. ');
  return d?.mensaje || 'No se pudo conectar con el servidor';
}

export default api;
