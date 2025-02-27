import React, { createContext, useState, useContext, useEffect, useRef } from 'react';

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

  useEffect(() => {
    // Limpiar el EventSource cuando el componente se desmonte
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const startSync = async (syncParams) => {
    
    try {
      // Cerrar EventSource previo si existe
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      // Crear nuevo EventSource
      const eventSource = new EventSource(`http://localhost:3000/api/sincronizar?${new URLSearchParams(syncParams)}`);
      eventSourceRef.current = eventSource;

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('SSE data recibida:', data);

        // CASO 2: Error de parámetros vacíos
        if (data.error === "Vacío") {
          console.log('SSE: Parámetros vacíos, no iniciando sincronización');
          eventSource.close();
          return;
        }

        // Si es solo la confirmación de clientId inicial, no hacer nada aún
        if (data.clientId && !data.progress && !data.spid && !data.sessionExists && !data.error) {
          setClientId(data.clientId);
          return;
        }

        // CASO 1: Hay una sesión existente, reabrir el modal y continuar seguimiento
        if (data.sessionExists) {
          console.log('SSE: Reconectando a sesión existente');
          setSyncInProgress(true);
          setModalOpenProgress(true);
          setDisabled(true);
          if (data.spid) setSessionId(data.spid);
          return;
        }

        // Activar UI solo cuando hay progreso real o un SPID
        if (data.spid || data.progress !== undefined) {
          // Iniciar UI si aún no está iniciada
          if (!syncInProgress) {
            setSyncInProgress(true);
            setProgress(0);
            setMessage('');
            setModalOpenProgress(true);
            setDisabled(true);
          }

          // Actualizar el SPID si está disponible
          if (data.spid) {
            setSessionId(data.spid);
          }

          // Actualizar el progreso
          if (data.progress !== undefined) {
            setProgress(data.progress);
            
            // Si llegó al 100%, finalizar
            if (data.progress === 100) {
              setMessage('¡Sincronización completada!');
                setSyncInProgress(false);
                setModalOpenProgress(false);
                setDisabled(false);
                eventSource.close();
            }
          }
        }
        
        // Manejo de errores del servidor
        if (data.error && data.error !== "Vacío") {
          setMessage(data.error);
          setSyncInProgress(false);
          setModalOpenProgress(false);
          setDisabled(false);
          eventSource.close();
        }
      };

      eventSource.onerror = (error) => {
        console.error('Error SSE:', error);
        setMessage('Hubo un error al recibir los datos de progreso.');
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
      
      // Cerrar primero el EventSource para detener los eventos
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      
      // Incluir sessionId en la URL si está disponible
      const queryParams = new URLSearchParams({
        clientId: clientId
      });
      
      if (sessionId) {
        queryParams.append('spid', sessionId);
        console.log('Cancelando con SPID:', sessionId);
      }
      
      const response = await fetch(`http://localhost:3000/api/cancelar-sincronizacion?${queryParams.toString()}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      console.log('Respuesta de cancelación:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Error al cancelar la sincronización');
      }

      
      // Usar el mensaje que viene del servidor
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

  const value = {
    syncInProgress,
    progress,
    message,
    modalOpenProgress,
    disabled,
    startSync,
    cancelSync,
  };

  return (
    <SyncContext.Provider value={value}>
      {children}
    </SyncContext.Provider>
  );
};

export const useSync = () => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSync debe ser usado dentro de un SyncProvider');
  }
  return context;
};