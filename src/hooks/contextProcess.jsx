import React, { createContext, useState, useContext, useEffect, useRef, useMemo } from 'react';
import { EventSource } from 'eventsource';
import { useAuth } from '../context/AuthContext';
import { redirectToLogin } from '../../utils/apiUtils';

const ProcessContext = createContext();

export const ProcessProvider = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [ProcessInProgress, setSyncInProgress] = useState(false);
  const [clientId, setClientId] = useState(null);
  const [message, setMessage] = useState('');
  const [modalOpenProgress, setModalOpenProgress] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const eventSourceRef = useRef(null);

  const API_BASE_URL = `${import.meta.env.VITE_API_URL}/sitiowebBack`;
  
  useEffect(() => {
    if( user && user.permissions  && user.permissions.includes("Ejecutar_Procesos")) {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }
  }, []);

  useEffect(() => {
    if(user){
      console.log('user', user);
    }
    if (!isLoading && isAuthenticated && user && user.permisos && user.permisos.includes("Ejecutar_Procesos")) {
      const checkExistingSession = async () => {
        if (user.email) {
        getInfoProcess({ clientId: user.email });
        }
      };

      checkExistingSession();
    }
  }, [isAuthenticated, isLoading]);

  const validarProceso = async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/iniciar-proceso`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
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

      console.log('proceso registrado:', result);
      return result;
    } catch (error) {
      // Detectar si es un error de red
      if (error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ERR_CONNECTION_REFUSED")) {
        return { error: "Error al iniciar el proceso. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio." };
      }

      console.error('Error al iniciar el proceso:', error.message);
      return { error: error.message };
    }
  };


  const startProcess = async (processParams) => {
    const resultado = await validarProceso(processParams);
    //si hubo error guardarlo en message
    if (resultado.error) {
      setMessage(resultado.error);
    } else {
      // si resultado no tubo error continuar con la funcion getInfoSync
      getInfoProcess({ clientId: user.email });
    }

  };

  const getInfoProcess = async (processParams) => {
    const authToken = "Este es mi token 123"
    try {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      const eventSource = new EventSource(
        `${API_BASE_URL}/api/ejecutar-proceso?${new URLSearchParams(processParams)}`,
        {
          fetch: (input, init) =>
            fetch(input, {
              ...init,
              credentials: 'include',
            }),
        }
      );
      eventSourceRef.current = eventSource;

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.error) {
          setMessage(data.error);
          setSyncInProgress(false);
          setModalOpenProgress(false);
          setDisabled(false);
          eventSource.close();
          return;
        }

        if (data.clientId) {
          setClientId(data.clientId);
        }

        if ((data.clientId && data.processStarting) || data.sessionExists) {
          console.log('SSE: Iniciando o reconectando al proceso');
          setSyncInProgress(true);
          setModalOpenProgress(true);
          setDisabled(true);
          return;
        }

        if (data.connection) {
          if (data.connection === 'closed') {
            setSyncInProgress(false);
            setModalOpenProgress(false);
            setDisabled(false);
            eventSource.close();

          }
        }

        if (data.complete) {
          setMessage(`${data.message} <br>Se enviará correo con los detalles.` || '¡Proceso realizado con éxito!<br>Se enviará correo con los detalles.');
          setSyncInProgress(false);
          setModalOpenProgress(false);
          setDisabled(false);
          eventSource.close();
        }
      };

      eventSource.onerror = () => {
        console.error('Error SSE');
        setMessage("Error en la conexión. Verifique su conexión e inténtelo nuevamente. Si el problema persiste, comuníquese con el administrador del servicio.");
        setSyncInProgress(false);
        setModalOpenProgress(false);
        setDisabled(false);
        eventSource.close();
      };

    } catch (error) {
      console.error('Error de proceso:', error);
      if (clientId) {
        setMessage("Error al iniciar el proceso. Verifique su conexión e inténtelo nuevamente. Si el problema persiste, comuníquese con el administrador del servicio.");
      } else {
        setMessage("Error al comprobar si hay un proceso en curso. Verifique su conexión e inténtelo nuevamente. Si el problema persiste, comuníquese con el administrador del servicio.");
      }

      setSyncInProgress(false);
      setModalOpenProgress(false);
      setDisabled(false);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    }
  };


  const value = useMemo(() => ({
    ProcessInProgress,
    message,
    modalOpenProgress,
    disabled,
    setMessage,
    startProcess,
    // Ya no exponemos cancelSync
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
    // Ya no incluimos cancelSync
  }, [context]);
};