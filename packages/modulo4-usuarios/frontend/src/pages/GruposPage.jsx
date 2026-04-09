import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/Grupos.css';

const GruposPage = () => {
  const { token } = useAuth();
  const [grupos, setGrupos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
  });

  useEffect(() => {
    cargarGrupos();
  }, []);

  const cargarGrupos = async () => {
    try {
      setLoading(true);
      const response = await api.grupos.listar();
      setGrupos(response.data.items || []);
    } catch (err) {
      console.error('Error cargando grupos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGrupo = async (e) => {
    e.preventDefault();
    try {
      await api.grupos.crear(formData.nombre, formData.descripcion);
      alert('Grupo creado correctamente');
      setFormData({ nombre: '', descripcion: '' });
      setShowCreateForm(false);
      cargarGrupos();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al crear grupo');
    }
  };

  const handleDeleteGrupo = async (grupo_id) => {
    if (!window.confirm('¿Está seguro de eliminar este grupo?')) return;
    try {
      await api.grupos.eliminar(grupo_id);
      cargarGrupos();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al eliminar grupo');
    }
  };

  if (loading) return <div className="loading">Cargando grupos...</div>;

  return (
    <div className="grupos-container">
      <div className="grupos-header">
        <h2>Mis Grupos</h2>
        <button
          className="btn-primary"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? 'Cancelar' : 'Crear Grupo'}
        </button>
      </div>

      {showCreateForm && (
        <form className="create-grupo-form" onSubmit={handleCreateGrupo}>
          <div className="form-group">
            <label>Nombre del grupo:</label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              placeholder="Mi Grupo"
              required
            />
          </div>

          <div className="form-group">
            <label>Descripción:</label>
            <textarea
              value={formData.descripcion}
              onChange={(e) =>
                setFormData({ ...formData, descripcion: e.target.value })
              }
              placeholder="Descripción del grupo (opcional)"
            />
          </div>

          <button type="submit" className="btn-success">
            Crear Grupo
          </button>
        </form>
      )}

      <div className="grupos-grid">
        {grupos.length === 0 ? (
          <p>No perteneces a ningún grupo aún. ¡Crea uno o espera una invitación!</p>
        ) : (
          grupos.map((grupo) => (
            <div key={grupo.id} className="grupo-card">
              <h3>{grupo.nombre}</h3>
              <p>{grupo.descripcion}</p>
              <small>Tu rol: {grupo.mi_rol}</small>
              <div className="grupo-actions">
                <button className="btn-primary btn-sm">Ver grupo</button>
                {grupo.mi_rol === 'admin' && (
                  <button
                    className="btn-danger btn-sm"
                    onClick={() => handleDeleteGrupo(grupo.id)}
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default GruposPage;
