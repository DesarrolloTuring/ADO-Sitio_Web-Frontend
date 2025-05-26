// src/context/AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

// Obtiene la URL base de la API desde las variables de entorno de Vite
const API_BASE_URL = import.meta.env.VITE_API_URL; // Ej: http://localhost:8080

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      if (!API_BASE_URL) {
        console.error("VITE_API_URL no está definida. No se puede verificar el estado de autenticación.");
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          credentials: 'include', 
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
  }, []);

  const login = () => {
    if (!API_BASE_URL) {
      console.error("VITE_API_URL no está definida. No se puede iniciar el login.");
      return;
    }
    window.location.href = `${API_BASE_URL}/auth/cyberark/login`;
  };

  const logout = async () => {
    if (!API_BASE_URL) {
      console.error("VITE_API_URL no está definida. No se puede completar el proceso de logout con el backend.");
      setUser(null);
      setIsAuthenticated(false);
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include', 
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Respuesta del backend para logout:', data.message);
        if (data.logoutUrl) {
          console.log('Redirigiendo a la URL de logout del proveedor OIDC:', data.logoutUrl);
          window.location.href = data.logoutUrl;
        } else {
          console.warn("Logout local exitoso, pero no se proporcionó URL de logout del proveedor OIDC.");
        }
      } else {
        console.error("Error en la respuesta del backend al cerrar sesión:", response.status, response.statusText);
      }
    } catch (error) {
      console.error("Error de red al intentar cerrar sesión:", error);

    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, isAuthenticated, isLoading, login, logout }}>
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
