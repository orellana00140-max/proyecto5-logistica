import api from './api.js';

export const listar = (params) => api.get('/facturas', { params }).then((r) => r.data.data);
export const obtener = (id) => api.get(`/facturas/${id}`).then((r) => r.data.data);
export const pendientes = () => api.get('/facturas/pendientes').then((r) => r.data.data);
export const crear = (datos) => api.post('/facturas', datos).then((r) => r.data);
export const cambiarEstado = (id, estado_pago) =>
  api.patch(`/facturas/${id}/estado`, { estado_pago }).then((r) => r.data);
export const descargarPdf = (id) =>
  api.get(`/facturas/${id}/pdf`, { responseType: 'blob' }).then((r) => r.data);
