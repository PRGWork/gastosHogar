import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const transaccionService = {
  obtenerTransacciones: (usuarioId, filtros = {}) => {
    return axios.get(`${API_BASE_URL}/transacciones`, {
      params: {
        usuario_id: usuarioId,
        ...filtros
      }
    });
  },

  obtenerTransaccion: (id) => {
    return axios.get(`${API_BASE_URL}/transacciones/${id}`);
  },

  crearTransaccion: (datos) => {
    return axios.post(`${API_BASE_URL}/transacciones`, datos);
  },

  actualizarTransaccion: (id, datos) => {
    return axios.put(`${API_BASE_URL}/transacciones/${id}`, datos);
  },

  eliminarTransaccion: (id) => {
    return axios.delete(`${API_BASE_URL}/transacciones/${id}`);
  },

  obtenerResumen: (usuarioId, filtros = {}) => {
    return axios.get(`${API_BASE_URL}/transacciones/resumen/mensual`, {
      params: {
        usuario_id: usuarioId,
        ...filtros
      }
    });
  }
};

export default transaccionService;
