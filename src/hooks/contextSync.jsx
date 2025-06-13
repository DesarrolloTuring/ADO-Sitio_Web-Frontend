import React, { createContext, useState, useContext, useEffect, useRef, useMemo } from 'react';
import { EventSource } from 'eventsource';
import { useAuth } from '../context/AuthContext';
import { redirectToLogin } from '../../utils/apiUtils';
const SyncContext = createContext();

export const SyncProvider = ({ children }) => {
  const [syncInProgress, setSyncInProgress] = useState(false);
  const [clientId, setClientId] = useState(null);
  const [message, setMessage] = useState('');
  const [modalOpenProgress, setModalOpenProgress] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const eventSourceRef = useRef(null);
  const { isAuthenticated, isLoading, user } = useAuth();

  const API_BASE_URL = `${import.meta.env.VITE_API_URL}/sitiowebBack`;

  useEffect(() => {
    if (user && !isLoading && isAuthenticated && user.permisos && user.permisos.includes("Sincronizar")) {
      return () => {
        if (eventSourceRef.current) {
          eventSourceRef.current.close();
          eventSourceRef.current = null;
        }
      };
    }
  }, []);

  useEffect(() => {
    if (!isLoading && isAuthenticated && user && user.permisos && user.permisos.includes("Sincronizar")) {
      const checkExistingSession = async () => {
        if (user.email) {
          getInfoSync({ clientId: user.email });
        }

      };
      checkExistingSession();
    }
  }, [isAuthenticated, isLoading]);

  const validarSincronizacion = async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/iniciar-sincronizar`, {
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
        result = await response.json(); // Intentar parsear JSON
      } catch {
        result = { error: "Error desconocido al procesar la respuesta del servidor." };
      }

      if (!response.ok) {
        let errorMessage = "Error al iniciar la sincronización.<br>Favor de ponerse en contacto con el administrador del servicio.";

        if (result.error) {
          errorMessage = `${result.error}<br>Favor de ponerse en contacto con el administrador del servicio.`;
        } else if (result.exist) {
          errorMessage = `${result.exist}<br>Ya existe una sincronización activa para tablas de tipo ${data.tableType}`;
        } else if (result.message) {
          errorMessage = `${result.message}<br>Actualmente hay un proceso en ejecución.`;
        }

        throw new Error(errorMessage);
      }

      console.log('Sincronización registrada:', result);
      return result;
    } catch (error) {
      // Detectar si es un error de red
      if (error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ERR_CONNECTION_REFUSED")) {
        return { error: "Error al iniciar la sincronización. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio." };
      }

      console.error('Error al iniciar la sincronización:', error.message);
      return { error: error.message };
    }
  };


  const startSync = async (syncParams) => {
    const resultado = await validarSincronizacion(syncParams);
    //si hubo error guardarlo en message
    if (resultado.error) {
      setMessage(resultado.error);
    } else {
      // si resultado no tubo error continuar con la funcion getInfoSync
      getInfoSync({ clientId: user.email });
    }

  };

  const getInfoSync = async (syncParams) => {
    try {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      const eventSource = new EventSource(
        `${API_BASE_URL}/api/sincronizar?${new URLSearchParams(syncParams)}`,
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
          setMessage(`${data.error}<br>Se enviará correo con los detalles.<br>Favor de ponerse en contacto con el administrador del servicio.`);
          setSyncInProgress(false);
          setModalOpenProgress(false);
          setDisabled(false);
          eventSource.close();
          return;
        }

        if (data.clientId) {
          setClientId(data.clientId);
        }

        if ((data.clientId && data.syncStarting) || data.sessionExists) {
          console.log('SSE: Iniciando o reconectando a sincronización');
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
          setMessage(`${data.message}<br>Se enviará correo con los detalles.` || 'Sincronización realizada con éxito!<br>Se enviará correo con los detalles.');
          setSyncInProgress(false);
          setModalOpenProgress(false);
          setDisabled(false);
          eventSource.close();
        }
      };

      eventSource.onerror = () => {
        console.error('Error SSE');
        setMessage("Error al comprobar si hay una sincronización en curso. Verifique su conexión e inténtelo nuevamente. Si el problema persiste, comuníquese con el administrador del servicio.");
        setSyncInProgress(false);
        setModalOpenProgress(false);
        setDisabled(false);
        eventSource.close();
      };

    } catch (error) {
      console.error('Error de sincronización:', error);
      if (clientId) {
        setMessage("Error al iniciar la sincronización. Verifique su conexión e inténtelo nuevamente. Si el problema persiste, comuníquese con el administrador del servicio.");
      } else {
        setMessage("Error al comprobar si hay una sincronización en curso. Verifique su conexión e inténtelo nuevamente. Si el problema persiste, comuníquese con el administrador del servicio.");
      }
      setSyncInProgress(false);
      setModalOpenProgress(false);
      setDisabled(false);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    }

  }


  const value = useMemo(() => ({
    syncInProgress,
    message,
    modalOpenProgress,
    disabled,
    setMessage,
    startSync,
    // Ya no exponemos cancelSync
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
    // Ya no incluimos cancelSync
  }, [context]);
};