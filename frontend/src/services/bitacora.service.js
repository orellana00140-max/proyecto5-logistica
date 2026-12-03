import api from './api.js';

// params: { pagina, limite, modulo, desde, hasta, id_usuario }
export const listar = (params) => api.get('/bitacora', { params }).then((r) => r.data.data);
