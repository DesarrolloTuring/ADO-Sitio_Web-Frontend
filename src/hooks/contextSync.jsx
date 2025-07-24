import React, { createContext, useState, useContext, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { redirectToLogin } from '../../utils/apiUtils';
import { useSystemStatus } from './useSystemStatus';

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/sitiowebBack`;

const SyncContext = createContext();

export const SyncProvider = ({ children }) => {
  const [syncInProgress, setSyncInProgress] = useState(false);
  const [message, setMessage] = useState('');
  const [modalOpenProgress, setModalOpenProgress] = useState(false);
  const [disabled, setDisabled] = useState(false);
  
  const pollingIntervalRef = useRef(null);
  const currentSyncIdRef = useRef(null);
  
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
          setDisabled(true);
        }
      }
    } catch (error) {
      console.error('Error verificando sincronización existente:', error);
    }
  };

  const startPolling = (syncId) => {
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
            
            setMessage('Sincronización finalizada. Se enviará correo con los detalles.');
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
  };

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    currentSyncIdRef.current = null;
  };

  const validarSincronizacion = async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/iniciar-sincronizar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });

      if (response && response.status === 401) {
        redirectToLogin();
        return { error: "Sesión expirada." };
      }

      let result;
      try {
        result = await response.json();
      } catch {
        result = { error: "Error desconocido al procesar la respuesta del servidor." };
      }

      if (!response.ok) {
        let errorMessage = "Error al iniciar la sincronización. Favor de ponerse en contacto con el administrador del servicio.";

        if (result.error) {
          errorMessage = `${result.error} Favor de ponerse en contacto con el administrador del servicio.`;
        } else if (result.exist) {
          errorMessage = `${result.exist} Ya existe una sincronización activa para tablas de tipo ${data.tableType}`;
        } else if (result.message) {
          errorMessage = `${result.message} Actualmente hay un proceso en ejecución.`;
        }

        throw new Error(errorMessage);
      }

      return result;
    } catch (error) {
      if (error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ERR_CONNECTION_REFUSED")) {
        return { error: "Error al iniciar la sincronización. Verifique su conexión e inténtelo nuevamente. Si el problema persiste, comuníquese con el administrador del servicio." };
      }

      return { error: error.message };
    }
  };

  const ejecutarSincronizacion = async (data) => {
    console.log("🔍 ejecutarSincronizacion - Enviando datos:", data);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/sincronizar`, {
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
      try {
        // Primero obtener el texto de la respuesta
        const responseText = await response.text();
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
  };

  const startSync = async (syncParams) => {
    // Primero validar
    const validationResult = await validarSincronizacion(syncParams);
    if (validationResult.error) {
      setMessage(validationResult.error);
      return;
    }

    // Luego ejecutar
    const executionResult = await ejecutarSincronizacion(syncParams);
    if (executionResult.error) {
      setMessage(executionResult.error);
      return;
    }

    // Si todo salió bien, iniciar estados locales y polling del sistema
    if (executionResult.syncId || executionResult.success) {
      setSyncInProgress(true);
      setModalOpenProgress(true);
      setDisabled(true);
      currentSyncIdRef.current = executionResult.syncId || `sync_${Date.now()}`;
      
      // Iniciar polling del sistema para detectar cuando termine
      startSystemPolling();
      
      startPolling(currentSyncIdRef.current);
    }
  };

  const value = useMemo(() => ({
    syncInProgress,
    message,
    modalOpenProgress,
    disabled,
    setMessage,
    startSync,
  }), [syncInProgress, message, modalOpenProgress, disabled]);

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