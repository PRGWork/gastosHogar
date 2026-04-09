import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/Usuarios.css';

const UsuariosPage = ({ grupoId }) => {
  const { token } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteData, setInviteData] = useState({
    email: '',
    rol_en_grupo: 'miembro',
  });

  useEffect(() => {
    cargarUsuarios();
  }, [grupoId]);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response = await api.usuarios.listar(grupoId);
      setUsuarios(response.data.items || []);
    } catch (err) {
      setError('Error al cargar usuarios');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await api.usuarios.invitar(grupoId, inviteData.email, inviteData.rol_en_grupo);
      alert('Invitación enviada correctamente');
      setInviteData({ email: '', rol_en_grupo: 'miembro' });
      setShowInviteForm(false);
      cargarUsuarios();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al enviar invitación');
    }
  };

  const handleRoleChange = async (usuarioId, nuevoRol) => {
    try {
      await api.usuarios.actualizarRol(usuarioId, grupoId, nuevoRol);
      cargarUsuarios();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al actualizar rol');
    }
  };

  const handleRemoveUser = async (usuarioId) => {
    if (!window.confirm('¿Está seguro de que desea eliminar este usuario del grupo?')) {
      return;
    }
    try {
      await api.usuarios.eliminarDelGrupo(usuarioId, grupoId);
      cargarUsuarios();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al eliminar usuario');
    }
  };

  if (loading) return <div className="loading">Cargando usuarios...</div>;

  return (
    <div className="usuarios-container">
      <div className="usuarios-header">
        <h2>Gestión de Usuarios - Grupo {grupoId}</h2>
        <button
          className="btn-primary"
          onClick={() => setShowInviteForm(!showInviteForm)}
        >
          {showInviteForm ? 'Cancelar' : 'Invitar Usuario'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showInviteForm && (
        <form className="invite-form" onSubmit={handleInvite}>
          <div className="form-group">
            <label>Email del usuario a invitar:</label>
            <input
              type="email"
              value={inviteData.email}
              onChange={(e) =>
                setInviteData({ ...inviteData, email: e.target.value })
              }
              placeholder="usuario@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Rol en el grupo:</label>
            <select
              value={inviteData.rol_en_grupo}
              onChange={(e) =>
                setInviteData({ ...inviteData, rol_en_grupo: e.target.value })
              }
            >
              <option value="miembro">Miembro</option>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
              <option value="viewer">Solo Lectura</option>
            </select>
          </div>

          <button type="submit" className="btn-success">
            Enviar Invitación
          </button>
        </form>
      )}

      <div className="usuarios-list">
        <h3>Miembros del Grupo ({usuarios.length})</h3>

        {usuarios.length === 0 ? (
          <p>No hay usuarios en el grupo</p>
        ) : (
          <table className="usuarios-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <td>{usuario.nombre}</td>
                  <td>{usuario.email}</td>
                  <td>
                    <select
                      value={usuario.rol_en_grupo || 'miembro'}
                      onChange={(e) =>
                        handleRoleChange(usuario.id, e.target.value)
                      }
                      className="role-select"
                    >
                      <option value="miembro">Miembro</option>
                      <option value="editor">Editor</option>
                      <option value="admin">Admin</option>
                      <option value="viewer">Solo Lectura</option>
                    </select>
                  </td>
                  <td>
                    <button
                      className="btn-danger btn-sm"
                      onClick={() => handleRemoveUser(usuario.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default UsuariosPage;
