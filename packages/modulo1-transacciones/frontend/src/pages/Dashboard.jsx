import React, { useState } from 'react';
import FormularioTransaccion from '../components/FormularioTransaccion';
import ListadoTransacciones from '../components/ListadoTransacciones';
import './Dashboard.css';

function Dashboard() {
  const [actualizadores, setActualizadores] = useState(0);

  // Datos de ejemplo - en producción vendría del módulo de categorías
  const categorias = [
    { id: 'comida', nombre: '🍔 Comida' },
    { id: 'transporte', nombre: '🚗 Transporte' },
    { id: 'servicios', nombre: '💡 Servicios' },
    { id: 'entretenimiento', nombre: '🎮 Entretenimiento' },
    { id: 'salud', nombre: '🏥 Salud' },
    { id: 'educacion', nombre: '📚 Educación' }
  ];

  // Datos de ejemplo - en producción vendría del módulo de usuarios
  const usuarioId = '1';

  const manejarTransaccionCreada = () => {
    setActualizadores(prev => prev + 1);
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>💰 Gestión de Transacciones</h1>
        <p>Módulo 1 - Sistema de Gestión del Hogar</p>
      </header>

      <div className="dashboard-contenedor">
        <aside className="sidebar">
          <FormularioTransaccion
            onTransaccionCreada={manejarTransaccionCreada}
            categorias={categorias}
            usuarioId={usuarioId}
          />
        </aside>

        <main className="contenido">
          <ListadoTransacciones 
            actualizadores={actualizadores}
            usuarioId={usuarioId}
          />
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
