import api from './api.js';

export const resumen = () => api.get('/dashboard').then((r) => r.data.data);
