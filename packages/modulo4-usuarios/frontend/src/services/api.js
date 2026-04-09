import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5004/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token a todas las solicitudes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar respuestas
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado, limpiar localStorage
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default {
  // Autenticación
  auth: {
    register: (email, nombre, password) =>
      api.post('/auth/register', { email, nombre, password }),
    login: (email, password) =>
      api.post('/auth/login', { email, password }),
    refresh: (refresh_token) =>
      api.post('/auth/refresh', { refresh_token }),
    getCurrentUser: () =>
      api.get('/auth/me'),
    updateProfile: (datos) =>
      api.put('/auth/me', datos),
  },

  // Usuarios
  usuarios: {
    listar: (grupo_id, pagina = 1, por_pagina = 10) =>
      api.get('/usuarios/', {
        params: { grupo_id, pagina, por_pagina }
      }),
    invitar: (grupo_id, email, rol_en_grupo = 'miembro') =>
      api.post('/usuarios/invitar', {
        grupo_id,
        email,
        rol_en_grupo
      }),
    getInvitaciones: (pagina = 1, por_pagina = 10) =>
      api.get('/usuarios/invitaciones', {
        params: { pagina, por_pagina }
      }),
    aceptarInvitacion: (invitacion_id) =>
      api.post(`/usuarios/invitaciones/${invitacion_id}/aceptar`),
    rechazarInvitacion: (invitacion_id) =>
      api.post(`/usuarios/invitaciones/${invitacion_id}/rechazar`),
    actualizarRol: (usuario_objetivo_id, grupo_id, nuevo_rol) =>
      api.put(`/usuarios/rol/${usuario_objetivo_id}`, null, {
        params: { grupo_id, nuevo_rol }
      }),
    eliminarDelGrupo: (usuario_objetivo_id, grupo_id) =>
      api.delete(`/usuarios/${usuario_objetivo_id}`, {
        params: { grupo_id }
      }),
  },

  // Grupos
  grupos: {
    crear: (nombre, descripcion = '') =>
      api.post('/grupos/', { nombre, descripcion }),
    listar: (pagina = 1, por_pagina = 10) =>
      api.get('/grupos/', { params: { pagina, por_pagina } }),
    obtener: (grupo_id) =>
      api.get(`/grupos/${grupo_id}`),
    actualizar: (grupo_id, nombre, descripcion) =>
      api.put(`/grupos/${grupo_id}`, { nombre, descripcion }),
    eliminar: (grupo_id) =>
      api.delete(`/grupos/${grupo_id}`),
  },
};
