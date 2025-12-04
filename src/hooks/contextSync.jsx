import React, { createContext, useState, useContext, useEffect, useRef, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { redirectToLogin } from '../../utils/apiUtils';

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
  const [alertModal, setAlertModal] = useState({ isOpen: false, type: '', message: '' });
  
  const pollingIntervalRef = useRef(null);
  const alertCheckIntervalRef = useRef(null);
  
  const { isAuthenticated, isLoading, user } = useAuth();

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      if (alertCheckIntervalRef.current) {
        clearInterval(alertCheckIntervalRef.current);
      }
    };
  }, []);

  // Función para detener polling del sistema
  const stopSystemPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  // Función para detener polling de alertas
  const stopAlertPolling = useCallback(() => {
    if (alertCheckIntervalRef.current) {
      clearInterval(alertCheckIntervalRef.current);
      alertCheckIntervalRef.current = null;
    }
  }, []);

  // Función para verificar si debe mostrar alerta al usuario
  const checkForAlerts = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verificar-estado-sincronizacion-usuario`, {
        method: 'GET',
        credentials: 'include',
      });

      if (response.status === 401) {
        redirectToLogin();
        stopAlertPolling();
        return;
      }

      if (response.ok) {
        const data = await response.json();
        const { SyncStatus, syncUserEmail } = data;

        // Verificar si hay un estado que requiere alerta (-1, -2, -3, 3)
        const statusesWithAlert = ['-1', '-2', '-3', '3'];
        
        if (statusesWithAlert.includes(SyncStatus)) {
          // Verificar si el usuario autenticado es el mismo que ejecutó la sincronización
          if (user?.correo && syncUserEmail && user.correo === syncUserEmail) {
            // Determinar el tipo y mensaje de alerta
            let alertType = 'info';
            let alertMessage = '';

            switch (SyncStatus) {
              case '-1':
                alertType = 'error';
                alertMessage = 'Error de sincronización. Por favor, revise los logs para más detalles.';
                break;
              case '-2':
                alertType = 'error';
                alertMessage = 'Error en la generación de extractos. Por favor, revise los logs para más detalles.';
                break;
              case '-3':
                alertType = 'error';
                alertMessage = 'Error en el flujo de Tableau. Por favor, revise los logs para más detalles.';
                break;
              case '3':
                alertType = 'success';
                alertMessage = 'Proceso completo finalizado con éxito.';
                break;
            }

            // Mostrar el modal de alerta
            setAlertModal({ isOpen: true, type: alertType, message: alertMessage });
            
            // Detener el polling de alertas
            stopAlertPolling();

            // Resetear la variable W_Sincronizacion
            await fetch(`${API_BASE_URL}/api/resetear-sincronizacion`, {
              method: 'POST',
              credentials: 'include',
            });
          }
        }
      }
    } catch (error) {
      console.error('Error verificando alertas de sincronización:', error);
    }
  }, [user, stopAlertPolling]);

  // Función para iniciar polling de alertas
  const startAlertPolling = useCallback(() => {
    if (alertCheckIntervalRef.current) {
      clearInterval(alertCheckIntervalRef.current);
    }

    alertCheckIntervalRef.current = setInterval(async () => {
      await checkForAlerts();
    }, 5000); // Verificar cada 5 segundos
  }, [checkForAlerts]);

  // Función para iniciar polling del sistema (verificar si hay sincronizaciones activas)
  const startSystemPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    pollingIntervalRef.current = setInterval(async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/verificar-estado-sistema`, {
          method: 'GET',
          credentials: 'include',
        });

        if (response.status === 401) {
          redirectToLogin();
          stopSystemPolling();
          return;
        }

        if (response.ok) {
          const data = await response.json();
          
          // Si NO hay sincronizaciones activas, detener polling y resetear interfaz
          if (!data.syncInProgress) {
            setSyncInProgress(false);
            setModalOpenProgress(false);
            setDisabled(false);
            setMessage('');
            stopSystemPolling();
          }
          // Si hay sincronizaciones activas, mantener el estado actual
        }
      } catch (error) {
        console.error('Error en polling del sistema:', error);
        // En caso de error, mantener el estado actual y continuar polling
      }
    }, 5000); // Verificar cada 5 segundos
  }, [stopSystemPolling]);

  const checkExistingSync = useCallback(async () => {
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
        
        // Solo configurar interfaz si hay SINCRONIZACIONES activas, no procesos
        if (data.syncInProgress) {
          setSyncInProgress(true);
          setModalOpenProgress(true);
          setMessage(data.message || SYNC_MESSAGES.IN_PROGRESS);
          setDisabled(true);
          
          // Iniciar polling del sistema para detectar cuando termine
          startSystemPolling();
        } else {
          setSyncInProgress(false);
          setModalOpenProgress(false);
          setDisabled(false);
        }
      }
    } catch (error) {
      console.error('Error verificando sincronización existente:', error);
    }
  }, [startSystemPolling]);

  // Verificar sincronizaciones existentes al cargar
  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.permisos?.includes("Sincronizar")) {
      checkExistingSync();
    }
  }, [isAuthenticated, isLoading, user, checkExistingSync]);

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
      // const contentType = response.headers.get('content-type');
      // console.log("📨 Content-Type:", contentType);

      let result;
      let responseText;
      try {
        // Primero obtener el texto de la respuesta
        responseText = await response.text();
        // console.log("📨 Response text:", responseText);
        
        // Verificar si la respuesta es HTML (error del servidor)
        if (responseText.trim().startsWith('<')) {
          console.error("❌ Servidor devolvió HTML en lugar de JSON");
          return { 
            error: "Error del servidor: El servidor devolvió una página de error en lugar de datos JSON. Por favor contacte al administrador." 
          };
        }
        
        // Intentar parsear como JSON
        result = JSON.parse(responseText);
        // console.log("📨 Parsed result:", result);
      } catch (parseError) {
        console.error("❌ Error parsing JSON:", parseError);
        return { 
          error: `Error de formato en la respuesta del servidor. Contacte al administrador del sistema.` 
        };
      }

      if (!response.ok) {
        let errorMessage = "Error al iniciar el proceso. Favor de ponerse en contacto con el administrador del servicio.";

        if (result.error) {
          errorMessage = `${result.error} Favor de ponerse en contacto con el administrador del servicio.`;
        } else if (result.exist) {
          errorMessage = `${result.exist}`;
        } else if (result.message) {
          errorMessage = `${result.message}`;
        }

        throw new Error(errorMessage);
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
    
    // Mostrar estado de inicio en la UI
    setSyncInProgress(true);
    setModalOpenProgress(true);
    setMessage(SYNC_MESSAGES.STARTING);
    setDisabled(true);
    
    // Ejecutar sincronización Fire and Forget
    const result = await ejecutarSincronizacion(syncParams);
    
    if (result.error) {
      // Si hay error, limpiar estado y mostrar error
      setSyncInProgress(false);
      setMessage(result.error);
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
    }
  }, [ejecutarSincronizacion, setMessage, setModalOpenProgress, setDisabled, startSystemPolling]);

  const value = useMemo(() => ({
    syncInProgress,
    message,
    modalOpenProgress,
    disabled,
    alertModal,
    setMessage,
    setAlertModal,
    startSync,
    startAlertPolling,
    stopAlertPolling,
  }), [syncInProgress, message, modalOpenProgress, disabled, alertModal, startSync, startAlertPolling, stopAlertPolling]);

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
};

export const useSync = () => {
  const context = useContext(SyncContext);
  return useMemo(() => context || {
    syncInProgress: false,
    message: '',
    modalOpenProgress: false,
    disabled: false,
    alertModal: { isOpen: false, type: '', message: '' },
    setAlertModal: () => { },
    startSync: () => { },
    startAlertPolling: () => { },
    stopAlertPolling: () => { },
  }, [context]);
};