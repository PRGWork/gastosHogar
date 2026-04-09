import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/Invitaciones.css';

const InvitacionesComponent = () => {
  const { usuario } = useAuth();
  const [invitaciones, setInvitaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarInvitaciones();
  }, []);

  const cargarInvitaciones = async () => {
    try {
      setLoading(true);
      const response = await api.get('/invitaciones');
      setInvitaciones(response.data);
    } catch (err) {
      setError('Error al cargar invitaciones');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const aceptarInvitacion = async (id) => {
    try {
      await api.post(`/invitaciones/${id}/aceptar`);
      cargarInvitaciones();
    } catch (err) {
      setError('Error al aceptar invitación');
      console.error('Error:', err);
    }
  };

  const rechazarInvitacion = async (id) => {
    try {
      await api.post(`/invitaciones/${id}/rechazar`);
      cargarInvitaciones();
    } catch (err) {
      setError('Error al rechazar invitación');
      console.error('Error:', err);
    }
  };

  if (loading) return <div className="loading">Cargando invitaciones...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="invitaciones-container">
      <h2>Invitaciones Pendientes</h2>

      {invitaciones.length === 0 ? (
        <p>No tienes invitaciones pendientes.</p>
      ) : (
        <div className="invitaciones-list">
          {invitaciones.map((invitacion) => (
            <div key={invitacion.id} className="invitacion-card">
              <div className="invitacion-info">
                <h3>{invitacion.grupo.nombre}</h3>
                <p>Invitado por: {invitacion.invitado_por.nombre}</p>
                <p className="invitacion-fecha">
                  Fecha: {new Date(invitacion.fecha_creacion).toLocaleDateString()}
                </p>
              </div>

              <div className="invitacion-actions">
                <button
                  className="btn-aceptar"
                  onClick={() => aceptarInvitacion(invitacion.id)}
                >
                  Aceptar
                </button>
                <button
                  className="btn-rechazar"
                  onClick={() => rechazarInvitacion(invitacion.id)}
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