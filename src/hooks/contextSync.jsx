import React, { createContext, useState, useContext, useEffect, useRef, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { redirectToLogin } from '../../utils/apiUtils';
import { useSystemStatus } from './useSystemStatus';

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/sitiowebBack`;

// Constantes para mensajes
export const SYNC_MESSAGES = {
  STARTING: "Iniciando sincronización...",
  SUCCESS: "Sincronización iniciada correctamente. Se enviará correo al finalizar.",
  IN_PROGRESS: "Hay una sincronización en ejecución"
};

const SyncContext = createContext();

export const SyncProvider = ({ children }) => {
  const [syncInProgress, setSyncInProgress] = useState(false);
  const [message, setMessage] = useState('');
  const [modalOpenProgress, setModalOpenProgress] = useState(false);
  const [disabled, setDisabled] = useState(false);
  
  const pollingIntervalRef = useRef(null);
  
  const { isAuthenticated, isLoading, user } = useAuth();
  const { startPolling: startSystemPolling } = useSystemStatus();

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  // Verificar sincronizaciones existentes al cargar
  useEffect(() => {
    if (!isLoading && isAuthenticated && user && user.permisos && user.permisos.includes("Sincronizar")) {
      checkExistingSync();
    }
  }, [isAuthenticated, isLoading, user]);

  const checkExistingSync = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verificar-estado-sistema`, {
        method: 'GET',
        credentials: 'include',
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      if (response.ok) {
        const data = await response.json();
        
        // Solo activar si hay una SINCRONIZACIÓN activa Y el usuario tiene permisos de sincronización
        if (data.syncInProgress && user.permisos.includes("Sincronizar")) {
          setSyncInProgress(true);
          setModalOpenProgress(true);
          setMessage(data.message || SYNC_MESSAGES.IN_PROGRESS);
          setDisabled(true);
        }
      }
    } catch (error) {
      console.error('Error verificando sincronización existente:', error);
    }
  };

  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    pollingIntervalRef.current = setInterval(async () => {
      try {
        // Verificar estado general del sistema para sincronizaciones
        const response = await fetch(`${API_BASE_URL}/api/verificar-estado-sistema`, {
          method: 'GET',
          credentials: 'include',
        });

        if (response.status === 401) {
          redirectToLogin();
          stopPolling();
          return;
        }

        if (response.ok) {
          const data = await response.json();
          
          // Si el sistema ya no está ocupado, la sincronización terminó
          if (!data.systemBusy) {
            setSyncInProgress(false);
            setModalOpenProgress(false);
            setDisabled(false);
            setMessage(''); // Limpiar mensaje cuando termine
            stopPolling();
          }
        }
      } catch (error) {
        console.error('Error en polling de sincronización:', error);
        setMessage("Error al verificar el estado de la sincronización. Verifique su conexión e inténtelo nuevamente.");
        setSyncInProgress(false);
        setModalOpenProgress(false);
        setDisabled(false);
        stopPolling();
      }
    }, 5000);
  }, [setSyncInProgress, setModalOpenProgress, setDisabled, setMessage]);

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  const ejecutarSincronizacion = useCallback(async (data) => {
    console.log("🔍 ejecutarSincronizacion - Enviando datos:", data);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/iniciar-sincronizacion`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(data)
      });

      console.log("📨 Response status:", response.status);
      console.log("📨 Response headers:", Object.fromEntries(response.headers.entries()));

      if (response.status === 401) {
        redirectToLogin();
        return { error: "Sesión expirada." };
      }

      // Obtener el content-type de la respuesta
      const contentType = response.headers.get('content-type');
      console.log("📨 Content-Type:", contentType);

      let result;
      let responseText;
      try {
        // Primero obtener el texto de la respuesta
        responseText = await response.text();
        console.log("📨 Response text:", responseText);
        
        // Verificar si la respuesta es HTML (error del servidor)
        if (responseText.trim().startsWith('<')) {
          console.error("❌ Servidor devolvió HTML en lugar de JSON");
          return { 
            error: "Error del servidor: El servidor devolvió una página de error en lugar de datos JSON. Por favor contacte al administrador." 
          };
        }
        
        // Intentar parsear como JSON
        result = JSON.parse(responseText);
        console.log("📨 Parsed result:", result);
      } catch (parseError) {
        console.error("❌ Error parsing JSON:", parseError);
        console.error("❌ Response text was:", responseText?.substring(0, 500));
        return { 
          error: `Error de formato en la respuesta del servidor. Contacte al administrador del sistema.` 
        };
      }

      if (!response.ok) {
        throw new Error(result.error || result.message || "Error al ejecutar la sincronización");
      }

      return result;
    } catch (error) {
      console.error("❌ Error en ejecutarSincronizacion:", error);
      
      if (error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ERR_CONNECTION_REFUSED")) {
        return { error: "Error de conexión. Verifique su conexión de red e inténtelo nuevamente." };
      }

      return { error: error.message };
    }
  }, []);

  const startSync = useCallback(async (syncParams) => {
    console.log("🚀 Iniciando sincronización con parámetros:", syncParams);
    
    // Mostrar estado de inicio
    setSyncInProgress(true);
    setModalOpenProgress(true);
    setMessage(SYNC_MESSAGES.STARTING);
    setDisabled(true);
    
    // Ejecutar sincronización Fire and Forget
    const result = await ejecutarSincronizacion(syncParams);
    
    if (result.error) {
      // Si hay error, mostrar y volver al estado inicial
      setMessage(result.error);
      setSyncInProgress(false);
      setModalOpenProgress(false);
      setDisabled(false);
      return;
    }

    // Si la sincronización se inició correctamente
    if (result.success) {
      console.log(`✅ Sincronización iniciada correctamente en modo Fire and Forget`);
      
      // Mostrar mensaje de que la sincronización se inició
      setMessage(SYNC_MESSAGES.SUCCESS);
      
      // Iniciar polling del sistema para detectar cuando termine
      startSystemPolling();
      
      startPolling();
    }
  }, [ejecutarSincronizacion, setMessage, setSyncInProgress, setModalOpenProgress, setDisabled, startSystemPolling, startPolling]);

  const value = useMemo(() => ({
    syncInProgress,
    message,
    modalOpenProgress,
    disabled,
    setMessage,
    startSync,
  }), [syncInProgress, message, modalOpenProgress, disabled, startSync]);

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
};

export const useSync = () => {
  const context = useContext(SyncContext);
  return useMemo(() => context || {
    syncInProgress: false,
    message: '',
    modalOpenProgress: false,
    disabled: false,
    startSync: () => { },
  }, [context]);
};