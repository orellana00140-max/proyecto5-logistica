
import api from './api.js';

export const listar = (params) =>
  api.get('/paquetes', { params }).then((r) => r.data.data);

export const obtener = (id) =>
  api.get(`/paquetes/${id}`).then((r) => r.data.data);

export const crear = (datos) =>
  api.post('/paquetes', datos).then((r) => r.data);

export const actualizar = (id, datos) =>
  api.put(`/paquetes/${id}`, datos).then((r) => r.data);
