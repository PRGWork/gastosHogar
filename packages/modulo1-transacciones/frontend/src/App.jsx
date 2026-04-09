import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Modulo1Transacciones from './pages/Modulo1Transacciones';
import Modulo2Categorias from './pages/Modulo2Categorias';
import Modulo3Reportes from './pages/Modulo3Reportes';
import Modulo4Usuarios from './pages/Modulo4Usuarios';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <header className="app-header">
            <div className="brand">
              <div className="brand-icon">🏠</div>
              <div>
                <h1>Gestión Hogar</h1>
                <p>Un solo lugar para todos los módulos</p>
              </div>
            </div>
            <nav className="main-nav">
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Inicio
              </NavLink>
              <NavLink to="/transacciones" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Transacciones
              </NavLink>
              <NavLink to="/categorias" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Categorías
              </NavLink>
              <NavLink to="/reportes" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Reportes
              </NavLink>
              <NavLink to="/usuarios" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Usuarios
              </NavLink>
            </nav>
          </header>

          <main className="app-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/transacciones" element={<Modulo1Transacciones />} />
              <Route path="/categorias" element={<Modulo2Categorias />} />
              <Route path="/reportes" element={<Modulo3Reportes />} />
              <Route path="/usuarios" element={<Modulo4Usuarios />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
