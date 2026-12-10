import api from './api.js';

export const listar = (params) => api.get('/clientes', { params }).then((r) => r.data.data);
export const obtener = (id) => api.get(`/clientes/${id}`).then((r) => r.data.data);
export const crear = (datos) => api.post('/clientes', datos).then((r) => r.data);
export const actualizar = (id, datos) => api.put(`/clientes/${id}`, datos).then((r) => r.data);
export const cambiarEstado = (id, activo) => api.patch(`/clientes/${id}/estado`, { activo }).then((r) => r.data);
