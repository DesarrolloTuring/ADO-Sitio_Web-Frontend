// src/components/ProtectedRoute.js
import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading, login } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      login(); 
    }else{
      
    }
  }, [isLoading, isAuthenticated, login]);
  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return null;
  }
  return children;
};

export default ProtectedRoute;