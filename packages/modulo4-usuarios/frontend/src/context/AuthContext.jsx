import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('access_token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Verificar autenticación al cargar
  useEffect(() => {
    const verificarAuth = async () => {
      if (token) {
        try {
          const response = await api.auth.getCurrentUser();
          setUsuario(response.data);
        } catch (err) {
          console.error('Error verificando autenticación:', err);
          setToken(null);
          localStorage.removeItem('access_token');
        }
      }
      setLoading(false);
    };

    verificarAuth();
  }, [token]);

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.auth.login(email, password);

      setToken(response.data.access_token);
      setUsuario(response.data.usuario);
      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('refresh_token', response.data.refresh_token);

      return true;
    } catch (err) {
      const mensaje = err.response?.data?.detail || 'Error al iniciar sesión';
      setError(mensaje);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, nombre, password) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.auth.register(email, nombre, password);

      setToken(response.data.access_token);
      setUsuario(response.data.usuario);
      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('refresh_token', response.data.refresh_token);

      return true;
    } catch (err) {
      const mensaje = err.response?.data?.detail || 'Error al registrar usuario';
      setError(mensaje);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUsuario(null);
    setToken(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  };

  const value = {
    usuario,
    token,
    loading,
    error,
    setError,
    login,
    register,
    logout,
    isAuthenticated: !!token,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
};
