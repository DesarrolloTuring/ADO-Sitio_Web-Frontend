import React, { createContext, useContext, useState, useRef, useMemo, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { redirectToLogin } from "../../utils/apiUtils";
import { useSystemStatus } from './useSystemStatus';

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/sitiowebBack`;

const ProcessContext = createContext();

export const ProcessProvider = ({ children }) => {
  const [ProcessInProgress, setProcessInProgress] = useState(false);
  const [message, setMessage] = useState('');
  const [modalOpenProgress, setModalOpenProgress] = useState(false);
  const [disabled, setDisabled] = useState(false);
  
  const pollingIntervalRef = useRef(null);
  const currentProcessIdRef = useRef(null);
  
  const { user, isAuthenticated, isLoading } = useAuth();
  const { startPolling: startSystemPolling } = useSystemStatus();

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  // Verificar procesos existentes al cargar
  useEffect(() => {
    if (!isLoading && isAuthenticated && user && user.permisos && user.permisos.includes("Ejecutar_Procesos")) {
      checkExistingProcess();
    }
  }, [isAuthenticated, isLoading, user]);

  const checkExistingProcess = async () => {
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
        
        // Solo activar si hay un PROCESO activo Y el usuario tiene permisos de procesos
        if (data.processInProgress && user.permisos.includes("Ejecutar_Procesos")) {
          setProcessInProgress(true);
          setModalOpenProgress(true);
          setDisabled(true);
        }
      }
    } catch (error) {
      console.error('Error verificando proceso existente:', error);
    }
  };

  const startPolling = (processId) => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    pollingIntervalRef.current = setInterval(async () => {
      try {
        // Verificar estado específico del proceso
        const response = await fetch(`${API_BASE_URL}/api/verificar-proceso/${processId}`, {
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
          
          // Si el proceso específico terminó
          if (!data.inProgress) {
            setProcessInProgress(false);
            setModalOpenProgress(false);
            setDisabled(false);
            
            let finalMessage = 'Proceso finalizado. Se enviará correo con los detalles.';
            setMessage(finalMessage);
            stopPolling();
          }
        }
      } catch (error) {
        console.error('Error en polling:', error);
        setMessage("Error al verificar el estado del proceso. Verifique su conexión e inténtelo nuevamente.");
        setProcessInProgress(false);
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
    currentProcessIdRef.current = null;
  };

  const validarProceso = async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/iniciar-proceso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });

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
        let errorMessage = "Error al iniciar el proceso.<br>Favor de ponerse en contacto con el administrador del servicio.";

        if (result.error) {
          errorMessage = `${result.error}<br>Favor de ponerse en contacto con el administrador del servicio.`;
        } else if (result.exist) {
          errorMessage = `${result.exist}<br> Actualmente hay un proceso en ejecución`;
        } else if (result.message) {
          errorMessage = `${result.message}<br>Actualmente hay una sincronización en curso.`;
        }

        throw new Error(errorMessage);
      }

      return result;
    } catch (error) {
      if (error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ERR_CONNECTION_REFUSED")) {
        return { error: "Error al iniciar el proceso. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio." };
      }

      return { error: error.message };
    }
  };

  const ejecutarProceso = async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/ejecutar-proceso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });

      if (response.status === 401) {
        redirectToLogin();
        return { error: "Sesión expirada." };
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Error al ejecutar el proceso");
      }

      return result;
    } catch (error) {
      return { error: error.message };
    }
  };

  const startProcess = async (processParams) => {
    // Primero validar
    const validationResult = await validarProceso(processParams);
    if (validationResult.error) {
      setMessage(validationResult.error);
      return;
    }

    // Luego ejecutar
    const executionResult = await ejecutarProceso(processParams);
    if (executionResult.error) {
      setMessage(executionResult.error);
      return;
    }

    // Si todo salió bien, iniciar estados locales y polling del sistema
    if (executionResult.processId) {
      setProcessInProgress(true);
      setModalOpenProgress(true);
      setDisabled(true);
      currentProcessIdRef.current = executionResult.processId;
      
      // Iniciar polling del sistema para detectar cuando termine
      startSystemPolling();
      
      startPolling(executionResult.processId);
    }
  };

  const value = useMemo(() => ({
    ProcessInProgress,
    message,
    modalOpenProgress,
    disabled,
    setMessage,
    startProcess,
  }), [ProcessInProgress, message, modalOpenProgress, disabled]);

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