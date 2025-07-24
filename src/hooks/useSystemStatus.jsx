import { useState, useEffect, useRef, useCallback } from 'react';

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/sitiowebBack`;

export const useSystemStatus = () => {
  const [processInProgress, setProcessInProgress] = useState(false);
  const [syncInProgress, setSyncInProgress] = useState(false);
  const [systemBusy, setSystemBusy] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef(null);
  const isPollingActive = useRef(false);
  
  const checkSystemStatus = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verificar-estado-sistema`, {
        method: 'GET',
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        setProcessInProgress(data.processInProgress);
        setSyncInProgress(data.syncInProgress);
        setSystemBusy(data.systemBusy);
        setIsLoading(false);
        
        // Si no hay actividad, detener polling
        if (!data.systemBusy && isPollingActive.current) {
          console.log('📊 Sistema inactivo - deteniendo polling');
          stopPolling();
        }
        
        return data;
      } else {
        // En caso de error, asumir sistema ocupado por seguridad
        setProcessInProgress(true);
        setSyncInProgress(true);
        setSystemBusy(true);
        setIsLoading(false);
        return { processInProgress: true, syncInProgress: true, systemBusy: true };
      }
    } catch (error) {
      console.error('Error verificando estado del sistema:', error);
      setProcessInProgress(true);
      setSyncInProgress(true);
      setSystemBusy(true);
      setIsLoading(false);
      return { processInProgress: true, syncInProgress: true, systemBusy: true };
    }
  }, []);

  const startPolling = useCallback(() => {
    if (isPollingActive.current) {
      console.log('⚠️ Polling ya está activo');
      return;
    }
    
    console.log('🚀 Iniciando polling del sistema');
    isPollingActive.current = true;
    
    // Verificar cada 5 segundos mientras esté activo
    intervalRef.current = setInterval(async () => {
      if (isPollingActive.current) {
        await checkSystemStatus();
      }
    }, 5000);
  }, [checkSystemStatus]);

  const stopPolling = useCallback(() => {
    console.log('🛑 Deteniendo polling del sistema');
    isPollingActive.current = false;
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const checkAndStartPollingIfNeeded = useCallback(async () => {
    const status = await checkSystemStatus();
    
    // Solo iniciar polling si hay actividad Y no está ya activo
    if (status.systemBusy && !isPollingActive.current) {
      console.log('📊 Sistema ocupado detectado - iniciando polling');
      startPolling();
    }
  }, [checkSystemStatus, startPolling]);

  // Verificación inicial al montar el componente
  useEffect(() => {
    console.log('🔄 useSystemStatus - Verificación inicial');
    checkAndStartPollingIfNeeded();
    
    return () => {
      stopPolling();
    };
  }, [checkAndStartPollingIfNeeded, stopPolling]);

  return { 
    processInProgress, 
    syncInProgress, 
    systemBusy, 
    isLoading, 
    refresh: checkSystemStatus,
    startPolling: checkAndStartPollingIfNeeded, // Exponer para uso externo
    stopPolling,
    isPollingActive: isPollingActive.current
  };
};