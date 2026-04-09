import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/Invitaciones.css';

const InvitacionesComponent = () => {
  const { token } = useAuth();
  const [invitaciones, setInvitaciones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarInvitaciones();
  }, []);

  const cargarInvitaciones = async () => {
    try {
      setLoading(true);
      const response = await api.usuarios.getInvitaciones();
      setInvitaciones(response.data.items || []);
    } catch (err) {
      console.error('Error cargando invitaciones:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAceptar = async (invitacion_id) => {
    try {
      await api.usuarios.aceptarInvitacion(invitacion_id);
      alert('Invitación aceptada');
      cargarInvitaciones();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al aceptar');
    }
  };

  const handleRechazar = async (invitacion_id) => {
    try {
      await api.usuarios.rechazarInvitacion(invitacion_id);
      alert('Invitación rechazada');
      cargarInvitaciones();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al rechazar');
    }
  };

  if (loading) return <div className="loading">Cargando invitaciones...</div>;

  return (
    <div className="invitaciones-container">
      <h2>Invitaciones Pendientes</h2>

      {invitaciones.length === 0 ? (
        <p className="no-invitations">No tienes invitaciones pendientes</p>
      ) : (
        <div className="invitaciones-list">
          {invitaciones.map((invitacion) => (
            <div key={invitacion.id} className="invitacion-card">
              <div className="invitacion-info">
                <h3>Invitación al Grupo: {invitacion.grupo_id}</h3>
                <p>Rol: <strong>{invitacion.rol_en_grupo}</strong></p>
                <p className="fecha">
                  {new Date(invitacion.fecha_invitacion).toLocaleDateString()}
                </p>
              </div>

              <div className="invitacion-actions">
                <button
                  className="btn-success"
                  onClick={() => handleAceptar(invitacion.id)}
                >
                  Aceptar
                </button>
                <button
                  className="btn-danger"
                  onClick={() => handleRechazar(invitacion.id)}
                >
                  Rechazar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InvitacionesComponent;
