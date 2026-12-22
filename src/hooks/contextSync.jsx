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
  const alertProcessedRef = useRef(false); // 🔒 Bandera para evitar procesar la misma alerta múltiples veces
  const currentSyncTypeRef = useRef(null); // 📋 Tipo de tabla de la sincronización actual
  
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
      console.log('🔍 checkForAlerts - Verificando alertas de sincronización...');
      console.log('🔍 Usuario autenticado:', user?.email);
      console.log('🔍 syncInProgress:', JSON.stringify(syncInProgress));
      console.log('🔒 alertProcessedRef.current:', alertProcessedRef.current);
      
      // Paso 1: Polling ligero - solo consultar el estado
      const statusResponse = await fetch(`${API_BASE_URL}/api/verificar-estado-sincronizacion-usuario`, {
        method: 'GET',
        credentials: 'include',
      });

      if (statusResponse.status === 401) {
        redirectToLogin();
        stopAlertPolling();
        return;
      }

      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        const { SyncStatus } = statusData;
        
        // console.log('📊 Estado recibido:', SyncStatus);

        // Si el estado vuelve a '0', resetear la bandera de alerta procesada
        if (SyncStatus === '0' && alertProcessedRef.current) {
          console.log('🔄 Estado reseteado a 0 - Permitiendo nuevas alertas');
          alertProcessedRef.current = false;
        }

        // Verificar si hay un estado final que requiere alerta (-1, -2, -3, 2, 3)
        // '2' = Sincronización finalizada con éxito
        // '3' = Proceso completo finalizado con éxito (incluye procesos de Tableau)
        const statusesWithAlert = ['-1', '-2', '-3', '2', '3'];
        
        if (statusesWithAlert.includes(SyncStatus)) {
          // console.log('✅ Estado final detectado:', SyncStatus);
          console.log('📋 Tipo de sincronización actual (tableTypeId):', currentSyncTypeRef.current);
          
          // 🔒 PREVENCIÓN DOBLE MODAL: Si ya se procesó una alerta, ignorar
          if (alertProcessedRef.current) {
            console.log('⚠️ Alerta ya procesada anteriormente - Ignorando para evitar duplicados');
            return;
          }
          
          // 📊 LÓGICA ESPECIAL PARA HECHOS:
          // Para tablas de hechos (ID 310), la sincronización pasa por estado '2' y luego '3'
          // Solo mostrar modal en estado '3' para evitar doble notificación
          // Para otras tablas, solo llega al estado '2' y ahí se debe mostrar el modal
          const isHechos = currentSyncTypeRef.current === 310;
          
          if (SyncStatus === '2' && isHechos) {
            console.log('⏭️ Estado 2 detectado para tablas de hechos - Esperando estado 3 para mostrar modal');
            return; // No mostrar modal aún, esperar al estado '3'
          }
          
          // Paso 2: Solo ahora consultar el email del usuario (1 única vez)
          const emailResponse = await fetch(`${API_BASE_URL}/api/obtener-correo-sincronizacion`, {
            method: 'GET',
            credentials: 'include',
          });

          if (emailResponse.ok) {
            const emailData = await emailResponse.json();
            const { syncUserEmail } = emailData;
            
            // console.log('📧 Correo recibido:', syncUserEmail);
            console.log('🔍 Comparando correos:', { userEmail: user?.email, syncUserEmail });
            
            // Verificar si el usuario autenticado es el mismo que ejecutó la sincronización
            if (user?.email && syncUserEmail && user.email === syncUserEmail) {
              console.log('✅ Usuario coincide - Mostrando modal de alerta');
              
              // Determinar el tipo y mensaje de alerta
              let alertType = 'info';
              let alertMessage = '';

              switch (SyncStatus) {
                case '-1':
                  alertType = 'error';
                  alertMessage = 'Error de sincronización. Se enviará un correo para más detalles.';
                  break;
                case '-2':
                  alertType = 'error';
                  alertMessage = 'Error en la ejecución de extractos. Se enviará un correo para más detalles.';
                  break;
                case '-3':
                  alertType = 'error';
                  alertMessage = 'Error en el flujo de Tableau. Se enviará un correo para más detalles.';
                  break;
                case '2':
                  alertType = 'success';
                  alertMessage = 'Sincronización finalizada con éxito.';
                  break;
                case '3':
                  alertType = 'success';
                  alertMessage = 'Sincronización finalizada con éxito.';
                  break;
              }

              console.log('🎯 Modal a mostrar:', { type: alertType, message: alertMessage, SyncStatus });

              // 🔒 Marcar que ya se procesó esta alerta
              alertProcessedRef.current = true;
              
              // 🎯 DESBLOQUEO INMEDIATO: Liberar interfaz para mejor UX
              setSyncInProgress(false);
              setModalOpenProgress(false);
              setDisabled(false);
              
              // Detener ambos pollings
              stopAlertPolling();
              stopSystemPolling();

              // Mostrar el modal de alerta (no bloqueante)
              setAlertModal({ isOpen: true, type: alertType, message: alertMessage });

              // NOTA: NO resetear la variable aquí - el backend lo hace automáticamente
              
              console.log('✅ Alerta procesada, interfaz desbloqueada y pollings detenidos');
            } else {
              console.log('⚠️ Usuario no coincide - Deteniendo polling (no es relevante para este usuario)');
              stopAlertPolling();
            }
          }
        } else {
          // Si el estado es 0 (inactivo) Y NO hay sincronización en progreso, detener el polling
          if (SyncStatus === '0' && !syncInProgress) {
            console.log('ℹ️ Estado inactivo (0) y sin sincronización en progreso - Deteniendo polling de alertas');
            stopAlertPolling();
          } else if (SyncStatus === '0' && syncInProgress) {
            console.log('⏳ Estado inactivo (0) pero sincronización en progreso - Continuando polling...');
          }
        }
      }
    } catch (error) {
      console.error('Error verificando alertas de sincronización:', error);
    }
  }, [user, syncInProgress, stopAlertPolling, stopSystemPolling, setSyncInProgress, setModalOpenProgress, setDisabled, setAlertModal]);

  // Función para iniciar polling de alertas
  const startAlertPolling = useCallback((delayStart = false) => {
    console.log('🚀 Iniciando polling de alertas de sincronización', delayStart ? 'con delay de 3 segundos' : 'inmediatamente');
    
    if (alertCheckIntervalRef.current) {
      clearInterval(alertCheckIntervalRef.current);
    }

    if (delayStart) {
      // Si se requiere delay (cuando se acaba de iniciar una sincronización),
      // esperar 3 segundos antes de la primera verificación
      console.log('⏳ Esperando 3 segundos antes de iniciar verificación...');
      setTimeout(() => {
        checkForAlerts();
        // Luego configurar el intervalo
        alertCheckIntervalRef.current = setInterval(async () => {
          await checkForAlerts();
        }, 5000); // Verificar cada 5 segundos
      }, 3000);
    } else {
      // Ejecutar verificación inmediatamente (cuando se entra al módulo)
      checkForAlerts();
      // Luego configurar el intervalo
      alertCheckIntervalRef.current = setInterval(async () => {
        await checkForAlerts();
      }, 5000); // Verificar cada 5 segundos
    }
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
    
    // 🔄 Resetear bandera de alerta procesada para permitir nueva alerta
    alertProcessedRef.current = false;
    
    // 📋 Guardar el tipo de tabla para saber si es de hechos (y esperar estado '3') o no
    currentSyncTypeRef.current = syncParams?.tableType?.id || null;
    console.log('📋 Guardando tipo de tabla:', currentSyncTypeRef.current);
    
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
      
      // Iniciar polling de alertas con delay para dar tiempo a que el job actualice el estado
      startAlertPolling(true);
    }
  }, [ejecutarSincronizacion, setMessage, setModalOpenProgress, setDisabled, startSystemPolling, startAlertPolling]);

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