import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const categoriaService = {
  obtenerCategorias: (usuarioId) =>
    axios.get(`${API_BASE_URL}/categorias`, { params: { usuario_id: usuarioId } }),

  crearCategoria: (categoria) =>
    axios.post(`${API_BASE_URL}/categorias`, categoria),

  actualizarCategoria: (id, categoria) =>
    axios.put(`${API_BASE_URL}/categorias/${id}`, categoria),

  obtenerPresupuestos: (usuarioId) =>
    axios.get(`${API_BASE_URL}/presupuestos`, { params: { usuario_id: usuarioId } }),

  crearPresupuesto: (presupuesto) =>
    axios.post(`${API_BASE_URL}/presupuestos`, presupuesto),

  actualizarPresupuesto: (presupuesto) =>
    axios.put(`${API_BASE_URL}/presupuestos`, presupuesto),

  obtenerAlertas: (usuarioId) =>
    axios.get(`${API_BASE_URL}/presupuestos/alertas`, { params: { usuario_id: usuarioId } }),
};

export default categoriaService;
