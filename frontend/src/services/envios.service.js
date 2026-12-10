import api from './api.js';

export const listar = (params) => api.get('/envios', { params }).then((r) => r.data.data);
export const obtener = (id) => api.get(`/envios/${id}`).then((r) => r.data.data);
export const catalogos = () => api.get('/envios/catalogos').then((r) => r.data.data);
export const crear = (datos) => api.post('/envios', datos).then((r) => r.data);
