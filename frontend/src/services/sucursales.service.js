import api from './api.js';

export const listar = (params) => api.get('/sucursales', { params }).then((r) => r.data.data);
export const obtener = (id) => api.get(`/sucursales/${id}`).then((r) => r.data.data);
export const crear = (datos) => api.post('/sucursales', datos).then((r) => r.data);
export const actualizar = (id, datos) => api.put(`/sucursales/${id}`, datos).then((r) => r.data);
export const cambiarEstado = (id, activa) => api.patch(`/sucursales/${id}/estado`, { activa }).then((r) => r.data);
