import api from './api.js';

export const login = (correo, password) =>
  api.post('/auth/login', { correo, password }).then((r) => r.data.data);

export const perfil = () => api.get('/auth/perfil').then((r) => r.data.data);

export const cambiarPassword = (actual, nueva) =>
  api.put('/auth/password', { actual, nueva }).then((r) => r.data);
