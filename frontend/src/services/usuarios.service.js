import api from './api.js';

export const listar = (params) => api.get('/usuarios', { params }).then((r) => r.data.data);
export const crear = (datos) => api.post('/usuarios', datos).then((r) => r.data);
export const actualizar = (id, datos) => api.put(`/usuarios/${id}`, datos).then((r) => r.data);
export const cambiarEstado = (id, activo) => api.patch(`/usuarios/${id}/estado`, { activo }).then((r) => r.data);
export const restablecerPassword = (id, password) => api.patch(`/usuarios/${id}/password`, { password }).then((r) => r.data);
export const roles = () => api.get('/roles').then((r) => r.data.data);
