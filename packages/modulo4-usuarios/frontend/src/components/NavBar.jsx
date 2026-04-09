import React from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

const NavBar = () => {
  const { usuario, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-left">
          <h1 className="navbar-title">Gestión de Usuarios</h1>
        </div>

        <div className="navbar-right">
          {usuario ? (
            <>
              <span className="usuario-info">
                {usuario.nombre} ({usuario.email})
              </span>
              <button className="btn-logout" onClick={logout}>
                Cerrar Sesión
              </button>
            </>
          ) : (
            <span>No autenticado</span>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
