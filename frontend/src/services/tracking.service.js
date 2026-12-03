import api from './api.js';


export const listarEstados = () =>
  api.get('/tracking/estados').then((r) => r.data.data);


export const consultarPorCodigo = (codigo) =>
  api.get(`/tracking/${encodeURIComponent(codigo.trim())}`).then((r) => r.data.data);


export const actualizarEstado = (datos) =>
  api.post('/tracking/estado', datos).then((r) => r.data);