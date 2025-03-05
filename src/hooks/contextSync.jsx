import React, { createContext, useState, useContext, useEffect, useRef, useMemo } from 'react';

const SyncContext = createContext();

export const SyncProvider = ({ children }) => {
  const [syncInProgress, setSyncInProgress] = useState(false);
  const [clientId, setClientId] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [modalOpenProgress, setModalOpenProgress] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const eventSourceRef = useRef(null);

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const checkExistingSession = async () => {
      startSync({ clientId: 'gera35san@gmail.com' });
    };

    checkExistingSession();
  }, []);


  const startSync = async (syncParams) => {
    try {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      const eventSource = new EventSource(`${API_BASE_URL}/api/sincronizar?${new URLSearchParams(syncParams)}`);
      eventSourceRef.current = eventSource;

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.error === "Vacío") {
          eventSource.close();
          return;
        }

        if (data.clientId && !data.progress && !data.spid && !data.sessionExists && !data.error) {
          setClientId(data.clientId);
          return;
        }

        if (data.sessionExists) {
          console.log('SSE: Reconectando a sesión existente');
          setSyncInProgress(true);
          setModalOpenProgress(true);
          setDisabled(true);
          if (data.spid) setSessionId(data.spid);
          return;
        }

        if (data.spid || data.progress !== undefined) {
          if (!syncInProgress) {
            setSyncInProgress(true);
            setProgress(0);
            setMessage('');
            setModalOpenProgress(true);
            setDisabled(true);
          }

          if (data.spid) {
            setSessionId(data.spid);
          }

          if (data.progress !== undefined) {
            setProgress(data.progress);
            if (data.progress === 100) {
              setMessage('¡Sincronización completada con éxito! Recibirás un correo electrónico con los detalles del proceso.');
              setSyncInProgress(false);
              setModalOpenProgress(false);
              setDisabled(false);
              eventSource.close();
            }
          }
        }

        if (data.error && data.error !== "Vacío") {
          setMessage(data.error);
          setSyncInProgress(false);
          setModalOpenProgress(false);
          setDisabled(false);
          eventSource.close();
        }
      };

      eventSource.onerror = () => {
        console.error('Error SSE');
        if (eventSource.readyState === EventSource.CLOSED) {
          setMessage('La conexión con el servidor se cerró inesperadamente.');
        } else {
          setMessage('Error al realizar la sincronización, inténtelo más tarde');
        }
        setSyncInProgress(false);
        setModalOpenProgress(false);
        setDisabled(false);
        eventSource.close();
      };

    } catch (error) {
      console.error('Error de sincronización:', error);
      setMessage(error.message || 'Hubo un error inesperado');
      setSyncInProgress(false);
      setModalOpenProgress(false);
      setDisabled(false);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    }
  };

  const cancelSync = async () => {
    if (!clientId) return;
    try {
      setDisabled(true);

      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }

      const queryParams = new URLSearchParams({ clientId });
      if (sessionId) queryParams.append('spid', sessionId);

      const response = await fetch(`${API_BASE_URL}/api/cancelar-sincronizacion?${queryParams.toString()}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      console.log('Respuesta de cancelación:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Error al cancelar la sincronización');
      }

      setMessage(data.message || '¡Sincronización cancelada correctamente!');
    } catch (error) {
      console.error('Error al cancelar:', error);
      setMessage(error.message || 'Hubo un error al cancelar la sincronización');
    } finally {
      setDisabled(false);
      setSyncInProgress(false);
      setClientId(null);
      setSessionId(null);
      setProgress(0);
      setModalOpenProgress(false);
    }
  };

  const value = useMemo(() => ({
    syncInProgress,
    progress,
    message,
    modalOpenProgress,
    disabled,
    setMessage,
    startSync,
    cancelSync,
  }), [syncInProgress, progress, message, modalOpenProgress, disabled]);

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
};

export const useSync = () => {
  const context = useContext(SyncContext);
  return useMemo(() => context || {
    syncInProgress: false,
    progress: 0,
    message: '',
    modalOpenProgress: false,
    disabled: false,
    startSync: () => { },
    cancelSync: () => { },
  }, [context]);
};
