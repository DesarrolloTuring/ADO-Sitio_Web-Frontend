import React, { createContext, useContext, useState, useRef, useMemo, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { redirectToLogin } from "../../utils/apiUtils";

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/sitiowebBack`;

// Constantes para mensajes
export const PROCESS_MESSAGES = {
  STARTING: "Iniciando proceso...",
  SUCCESS: "Proceso iniciado correctamente. Se enviará correo al finalizar.",
  IN_PROGRESS: "Hay un proceso en ejecución"
};

const ProcessContext = createContext();

export const ProcessProvider = ({ children }) => {
  const [ProcessInProgress, setProcessInProgress] = useState(false);
  const [message, setMessage] = useState('');
  const [modalOpenProgress, setModalOpenProgress] = useState(false);
  const [disabled, setDisabled] = useState(false);
  
  const pollingIntervalRef = useRef(null);
  
  const { user, isAuthenticated, isLoading } = useAuth();

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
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

  // Función para iniciar polling del sistema (verificar si hay procesos activos)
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

        // Si la sesión expiró, redirigir a login y detener polling
        if (response.status === 401) {
          redirectToLogin();
          stopSystemPolling();
          return;
        }

        if (response.ok) {
          const data = await response.json();
          
          // Si NO hay procesos activos, detener polling y resetear interfaz
          // (independientemente de si hay sincronizaciones activas)
          if (!data.processInProgress) {
            setProcessInProgress(false);
            setModalOpenProgress(false);
            setDisabled(false);
            setMessage('');
            stopSystemPolling();
          }
          // Si hay procesos activos, mantener el estado actual
        }
      } catch (error) {
        console.error('Error en polling del sistema:', error);
        // En caso de error, mantener el estado actual y continuar polling
      }
    }, 5000); // Verificar cada 5 segundos
  }, [stopSystemPolling]);

  const checkExistingProcess = useCallback(async () => {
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
        
        // Solo configurar interfaz si hay PROCESOS activos, no sincronizaciones
        if (data.processInProgress) {
          setProcessInProgress(true);
          setModalOpenProgress(true);
          setMessage(data.message || PROCESS_MESSAGES.IN_PROGRESS);
          setDisabled(true);
          
          // Iniciar polling del sistema para detectar cuando termine
          startSystemPolling();
        } else {
          setProcessInProgress(false);
          setModalOpenProgress(false);
          setDisabled(false);
        }
      }
    } catch (error) {
      console.error('Error verificando proceso existente:', error);
    }
  }, [startSystemPolling]);

  // Verificar procesos existentes al cargar
  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.permisos?.includes("Ejecutar_Procesos")) {
      checkExistingProcess();
    }
  }, [isAuthenticated, isLoading, user, checkExistingProcess]);

  const ejecutarProceso = useCallback(async (data) => {
    console.log("🔍 Ejecutando proceso unificado - Enviando datos:", data);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/iniciar-proceso`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(data)
      });

      console.log("📨 Response status:", response.status);

      if (response.status === 401) {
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
      console.error("❌ Error en ejecutarProceso:", error);
      
      if (error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ERR_CONNECTION_REFUSED")) {
        return { error: "Error de conexión. Verifique su conexión de red e inténtelo nuevamente." };
      }

      return { error: error.message };
    }
  }, []);

  const startProcess = useCallback(async (processParams) => {
    console.log("🚀 Iniciando proceso con parámetros:", processParams);
    
    // Mostrar estado de inicio
    setProcessInProgress(true);
    setModalOpenProgress(true);
    setMessage(PROCESS_MESSAGES.STARTING);
    setDisabled(true);
    
    // Ejecutar proceso Fire and Forget
    const executionResult = await ejecutarProceso(processParams);
    
    if (executionResult.error) {
      // Si hay error, mostrar y volver al estado inicial
      setMessage(executionResult.error);
      setProcessInProgress(false);
      setModalOpenProgress(false);
      setDisabled(false);
      return;
    }

    // Si el proceso se inició correctamente
    if (executionResult.success) {
      console.log(`✅ Proceso iniciado correctamente en modo Fire and Forget`);
      
      // Mostrar mensaje de que el proceso se inició
      setMessage(PROCESS_MESSAGES.SUCCESS);
      
      // Iniciar polling del sistema para detectar cuando termine
      startSystemPolling();
    }
  }, [ejecutarProceso, startSystemPolling]);

  const value = useMemo(() => ({
    ProcessInProgress,
    message,
    modalOpenProgress,
    disabled,
    setMessage,
    startProcess,
  }), [ProcessInProgress, message, modalOpenProgress, disabled, startProcess]);

  return <ProcessContext.Provider value={value}>{children}</ProcessContext.Provider>;
};

export const useProcess = () => {
  const context = useContext(ProcessContext);
  return useMemo(() => context || {
    ProcessInProgress: false,
    message: '',
    modalOpenProgress: false,
    disabled: false,
    startProcess: () => { },
  }, [context]);
};