import api from './api.js';

// tipo: envios | ingresos | sucursales ; params: { desde, hasta, estado }
export const generar = (tipo, params) => api.get(`/reportes/${tipo}`, { params }).then((r) => r.data.data);
export const exportar = (tipo, formato, params) =>
  api.get(`/reportes/${tipo}/exportar`, { params: { ...params, formato }, responseType: 'blob' })
    .then((r) => r.data);

// Dispara la descarga de un Blob en el navegador
export function descargarBlob(blob, nombre) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}
