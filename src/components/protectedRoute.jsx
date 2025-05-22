// src/components/ProtectedRoute.js
import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import PageError from '../screens/pageError';

const ProtectedRoute = ({ children, requiredPermissions }) => {
  const { isAuthenticated, isLoading, login, user } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      login();
    }
  }, [isLoading, isAuthenticated, login]);
  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return null;
  }

  if (user && (user.permisos == null || user.permisos.length === 0)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Chequeo #2: Permisos específicos requeridos por la ruta.
  if (requiredPermissions && user && user.permisos && user.permisos.length > 0) {
    const hasAllPermissions =  requiredPermissions.some(permission =>
      user.permisos.includes(permission)
    );

    if (!hasAllPermissions) {
      // Si el usuario tiene permisos, pero no los específicos para *esta* ruta,
      // muestra un mensaje de "no encontrado" en la URL actual.
      return (
        <div style={{ padding: '20px', textAlign: 'center', marginTop: '50px' }}>
          <h1>Página no encontrada</h1>
          <p>La URL solicitada no fue encontrada en este servidor o no tienes los permisos específicos necesarios para acceder a este recurso.</p>
        </div>
      );
    }
  }

  // Si todas las verificaciones pasan (autenticado, tiene permisos generales, y cumple con permisos específicos si los hay)
  return children;
};

export default ProtectedRoute;