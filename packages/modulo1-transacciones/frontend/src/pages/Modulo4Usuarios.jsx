import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
import GruposPage from './GruposPage';
import InvitacionesComponent from '../components/InvitacionesComponent';
import NavBar from '../components/NavBar';
import './Modulo4Usuarios.css';

function Modulo4Usuarios() {
  const { usuario } = useAuth();
  const [currentView, setCurrentView] = useState('login');

  if (!usuario) {
    return (
      <div className="users-module">
        {currentView === 'login' && (
          <LoginPage onSwitchToRegister={() => setCurrentView('register')} />
        )}
        {currentView === 'register' && (
          <RegisterPage onSwitchToLogin={() => setCurrentView('login')} />
        )}
      </div>
    );
  }

  return (
    <div className="users-module">
      <NavBar />
      <div className="users-content">
        <div className="users-navigation">
          <button
            className={`nav-btn ${currentView === 'grupos' ? 'active' : ''}`}
            onClick={() => setCurrentView('grupos')}
          >
            Grupos
          </button>
          <button
            className={`nav-btn ${currentView === 'invitaciones' ? 'active' : ''}`}
            onClick={() => setCurrentView('invitaciones')}
          >
            Invitaciones
          </button>
        </div>

        <div className="users-main-content">
          {currentView === 'grupos' && <GruposPage />}
          {currentView === 'invitaciones' && <InvitacionesComponent />}
        </div>
      </div>
    </div>
  );
}

export default Modulo4Usuarios;
