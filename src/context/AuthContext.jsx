// src/context/AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

// Obtiene la URL base de la API desde las variables de entorno de Vite
const API_BASE_URL = import.meta.env.VITE_API_URL;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      setIsLoading(true);
      try {
        // Llama al endpoint /auth/me para verificar la sesión
        // ¡IMPORTANTE! Añadir credentials: 'include' para enviar cookies
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          credentials: 'include', // Permite el envío de cookies en solicitudes cross-origin
        });

        if (response.ok) {
          const data = await response.json();
          if (data.loggedIn && data.user) {
            setUser(data.user);
            setIsAuthenticated(true);
          } else {
            setUser(null);
            setIsAuthenticated(false);
          }
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error("Error al verificar estado de autenticación:", error);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []); // El array vacío asegura que se ejecute solo una vez al montar el componente

  const login = () => {
    // Redirige al endpoint del backend que INICIA el flujo OIDC.
    // La URL completa será, por ejemplo: http://localhost:8080/auth/cyberark/login
    window.location.href = `${API_BASE_URL}/auth/cyberark/login`;
  };

  const logout = async () => {
    try {
      // Llama al endpoint de logout de tu backend
      // ¡IMPORTANTE! Añadir credentials: 'include' también aquí
      await fetch(`${API_BASE_URL}/auth/logout`, { // Asumiendo que tu endpoint de logout es /auth/logout
        method: 'POST',
        credentials: 'include', // Permite el envío de cookies
      });
    } catch (error) {
      console.error("Error al cerrar sesión en el backend:", error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, logout }}>
      {!isLoading ? children : null}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};
