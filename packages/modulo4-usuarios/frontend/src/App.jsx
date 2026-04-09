import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import NavBar from './components/NavBar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import GruposPage from './pages/GruposPage';
import InvitacionesComponent from './components/InvitacionesComponent';
import './App.css';

function App() {
  const { isAuthenticated, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('login');

  if (loading) {
    return <div className="loading-screen">Cargando...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="auth-pages">
        {currentPage === 'login' ? (
          <>
            <LoginPage onLoginSuccess={() => setCurrentPage('grupos')} />
            <p className="auth-switch">
              ¿No tienes cuenta?{' '}
              <button
                className="link-button"
                onClick={() => setCurrentPage('register')}
              >
                Regístrate
              </button>
            </p>
          </>
        ) : (
          <>
            <RegisterPage onRegisterSuccess={() => setCurrentPage('grupos')} />
            <p className="auth-switch">
              ¿Ya tienes cuenta?{' '}
              <button
                className="link-button"
                onClick={() => setCurrentPage('login')}
              >
                Inicia sesión
              </button>
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <NavBar />
      <div className="app-container">
        <div className="page-container">
          <InvitacionesComponent />
          <GruposPage />
        </div>
      </div>
    </>
  );
}

export default App;
