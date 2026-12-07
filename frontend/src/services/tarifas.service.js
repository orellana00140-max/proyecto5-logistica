
import api from './api.js';

// Consultar tarifas
export const listar = (params) =>
  api.get('/tarifas', { params }).then((r) => r.data.data);

// Consultar una tarifa
export const obtener = (id) =>
  api.get(`/tarifas/${id}`).then((r) => r.data.data);

// Registrar una tarifa
export const crear = (datos) =>
  api.post('/tarifas', datos).then((r) => r.data);

// Actualizar una tarifa
export const actualizar = (id, datos) =>
  api.put(`/tarifas/${id}`, datos).then((r) => r.data);

// Activar o desactivar una tarifa
export const cambiarEstado = (id, activa) =>
  api.patch(`/tarifas/${id}/estado`, { activa }).then((r) => r.data);
