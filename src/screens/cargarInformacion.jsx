import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { Card } from "../components/Card";
import ModalMessage from "../components/modalMessage";
import ModalProgress from "../components/modalProgress";
import { validateFiles as validateFilesAPI, uploadFiles, startTableauCombinedAsync, getTableauJobStatus } from "../api/fileUpload";
import "../css/generalModulos.css";
import "../css/cargarInformacion.css";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  X,
  BarChart3,
} from "lucide-react";

const CargarInformacion = () => {

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadStatus, setUploadStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewData, setPreviewData] = useState([]);
  const [openModalMessage, setOpenModalMessage] = useState(false);
  const [openModalConfirm, setOpenModalConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [confirmMessage, setConfirmMessage] = useState("");
  const [openModalConfirmTableau, setOpenModalConfirmTableau] = useState(false);
  const [tableauOperation, setTableauOperation] = useState("");
  const [tableauLoading, setTableauLoading] = useState(false);
  const [tableauJobId, setTableauJobId] = useState(null);
  const [tableauProgress, setTableauProgress] = useState(0);
  const [filesUploaded, setFilesUploaded] = useState(false);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    validateFiles(files);
  };

  const handleAddMoreFiles = (event) => {
    const newFiles = Array.from(event.target.files);
    if (newFiles.length > 0) {
      // Combinar archivos existentes con los nuevos
      const combinedFiles = [...selectedFiles, ...newFiles];
      validateFiles(combinedFiles);
    }
    // Limpiar el input para permitir seleccionar los mismos archivos de nuevo si es necesario
    event.target.value = '';
  };

  const handleAddMoreFilesClick = () => {
    // Crear un input file temporal y hacer clic en él
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = '.xlsx,.xls';
    input.onchange = handleAddMoreFiles;
    input.click();
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const files = Array.from(event.dataTransfer.files);
    validateFiles(files);
  };

  const handleRemoveFile = async (indexToRemove) => {
    const updatedFiles = selectedFiles.filter((_, index) => index !== indexToRemove);
    const updatedPreviewData = previewData.filter((_, index) => index !== indexToRemove);
    
    setSelectedFiles(updatedFiles);
    setPreviewData(updatedPreviewData);
    
    // Si no quedan archivos, resetear estados
    if (updatedFiles.length === 0) {
      setUploadStatus("");
      setPreviewData([]);
      setFilesUploaded(false); // Deshabilitar el botón de Tableau si no hay archivos
    }
  };

  const validateFiles = async (files) => {
    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];

    const validFiles = files.filter(file => allowedTypes.includes(file.type));
    const invalidFiles = files.filter(file => !allowedTypes.includes(file.type));

    if (invalidFiles.length > 0) {
      setMessage(`Se encontraron ${invalidFiles.length} archivo(s) no válido(s). Solo se permiten archivos Excel (.xlsx o .xls)`);
      setMessageType("warning");
      setOpenModalMessage(true);
    }

    if (validFiles.length > 0) {
      setSelectedFiles(validFiles);
      setUploadStatus("");
      await previewExcels(validFiles);
    } else if (invalidFiles.length > 0) {
      setUploadStatus("error");
      setSelectedFiles([]);
      setPreviewData([]);
    }
  };

  const previewExcels = async (files) => {
    try {
      setLoading(true);
      console.log('📁 Enviando archivos para validación:', files.map(f => ({ name: f.name, size: f.size })));
      
      // Llamar al backend para validar archivos
      const response = await validateFilesAPI(files);
      console.log('📋 Respuesta del servidor:', response);
      
      if (response.success) {
        // Mapear la respuesta del backend al formato esperado por el frontend
        const filesPreviews = response.data.files.map(fileData => ({
          file: files.find(f => f.name === fileData.fileName),
          headers: fileData.headers,
          rows: fileData.data,
          totalRows: fileData.totalRows,
          hasError: fileData.hasError,
          errorMessage: fileData.errorMessage,
          errors: fileData.errors || [],
          cellErrors: fileData.cellErrors || [], // Agregar información de errores de celdas
          hasMoreErrors: fileData.hasMoreErrors || false // Indicador de más errores
        }));
        
        console.log('✅ Archivos procesados correctamente:', filesPreviews.length);
        setPreviewData(filesPreviews);
        
        // Si hay archivos con errores, mostrar mensaje resumido en el modal
        const filesWithErrors = filesPreviews.filter(fp => fp.hasError);
        if (filesWithErrors.length > 0) {
          // Crear mensaje resumido para el modal
          let modalMessage = '';
          if (filesWithErrors.length === 1) {
            modalMessage = `Se encontraron errores en el archivo "${filesWithErrors[0].file.name}". Revise los detalles en la vista previa para más información.`;
          } else {
            const fileNames = filesWithErrors.map(f => `"${f.file.name}"`).join(', ');
            modalMessage = `Se encontraron errores en ${filesWithErrors.length} archivo(s): ${fileNames}. Revise los detalles en la vista previa para más información.`;
          }
          
          setMessage(modalMessage);
          setMessageType("error");
          setOpenModalMessage(true);
        }
      } else {
        console.error('❌ Error en la respuesta del servidor:', response);
        
        // Extraer mensaje de error más específico
        let errorMessage = "Error al validar los archivos.";
        if (response.error) {
          // Si hay un mensaje de error específico del servidor
          errorMessage = response.error;
        } else if (response.message) {
          errorMessage = `Error al validar los archivos: ${response.message}`;
        }
        
        setMessage(errorMessage);
        setMessageType("error");
        setOpenModalMessage(true);
        setPreviewData([]);
      }
    } catch (error) {
      console.error("Error al validar los archivos:", error);
      setPreviewData([]);
      
      // Mejorar el manejo de errores para mostrar más información
      let errorMessage = "Error al validar los archivos. Verifique la conexión y vuelva a intentar.";
      
      if (error.response) {
        // Error de respuesta del servidor
        const statusCode = error.response.status;
        const responseData = error.response.data;
        
        if (statusCode === 400 && responseData?.message) {
          errorMessage = `Error de validación: ${responseData.message}`;
        } else if (statusCode === 500) {
          errorMessage = "Error interno del servidor durante la validación.";
        } else {
          errorMessage = `Error del servidor (${statusCode}): ${responseData?.message || 'Error desconocido'}`;
        }
      } else if (error.message) {
        errorMessage = `Error de red: ${error.message}`;
      }
      
      setMessage(errorMessage);
      setMessageType("error");
      setOpenModalMessage(true);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) {
      setMessage("Seleccione al menos un archivo antes de continuar.");
      setMessageType("warning");
      setOpenModalMessage(true);
      return;
    }

    // Verificar si hay archivos con errores de datos (que bloquean la carga)
    const filesWithDataErrors = previewData.filter(fp => 
      fp.hasError && (
        (fp.errors && fp.errors.length > 0) || 
        (fp.cellErrors && fp.cellErrors.length > 0)
      )
    );
    const filesWithoutErrors = previewData.filter(fp => 
      !fp.hasError || (
        (!fp.errors || fp.errors.length === 0) && 
        (!fp.cellErrors || fp.cellErrors.length === 0)
      )
    );
    
    // Si todos los archivos tienen errores de datos, bloquear la carga
    if (filesWithDataErrors.length > 0 && filesWithoutErrors.length === 0) {
      setMessage(`Todos los archivos tienen errores que deben corregirse antes de la carga.`);
      setMessageType("error");
      setOpenModalMessage(true);
      return;
    }

    // Preparar mensaje de confirmación
    let confirmationMessage;
    if (filesWithDataErrors.length > 0 && filesWithoutErrors.length > 0) {
      // Algunos archivos tienen errores
      const validFileNames = filesWithoutErrors.map(fp => `"${fp.file.name}"`).join(', ');
      const errorFileNames = filesWithDataErrors.map(fp => `"${fp.file.name}"`).join(', ');
      
      confirmationMessage = `Se cargarán los siguientes archivos válidos:<br><strong>${validFileNames}</strong><br><br>Los siguientes archivos con errores serán omitidos:<br><strong>${errorFileNames}</strong><br><br>¿Desea continuar con la carga?`;
    } else {
      // Todos los archivos están bien
      const allFileNames = selectedFiles.map(file => `"${file.name}"`).join(', ');
      confirmationMessage = `¿Está seguro que desea cargar los siguientes archivos?<br><strong>${allFileNames}</strong>`;
    }

    setConfirmMessage(confirmationMessage);
    setOpenModalConfirm(true);
  };

  const handleConfirmUpload = async () => {
    setOpenModalConfirm(false);
    setLoading(true);

    try {
      // Filtrar archivos válidos (sin errores de datos)
      const filesWithoutErrors = previewData.filter(fp => 
        !fp.hasError || (
          (!fp.errors || fp.errors.length === 0) && 
          (!fp.cellErrors || fp.cellErrors.length === 0)
        )
      );
      const validFiles = filesWithoutErrors.map(fp => fp.file);

      if (validFiles.length === 0) {
        throw new Error("No hay archivos válidos para cargar");
      }

      // Llamar al backend para cargar archivos
      const response = await uploadFiles(validFiles);
      
      if (response.success) {
        setUploadStatus("success");
        setFilesUploaded(true); // Habilitar el botón de Tableau
        setMessage(`${response.data.successfulFiles} archivo(s) cargado(s) correctamente`);
        setMessageType("success");
        setOpenModalMessage(true);
      } else {
        throw new Error(response.message || "Error al cargar los archivos");
      }
    } catch (error) {
      console.error("Upload error:", error);
      setUploadStatus("error");
      setMessage(`Error al cargar los datos: ${error.message}`);
      setMessageType("error");
      setOpenModalMessage(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelUpload = () => {
    setOpenModalConfirm(false);
  };

  const handleCloseModal = () => {
    setOpenModalMessage(false);
    setMessage("");
    setMessageType("info");
  };

  const resetForm = () => {
    setSelectedFiles([]);
    setUploadStatus("");
    setPreviewData([]);
    setFilesUploaded(false); // Deshabilitar el botón de Tableau al limpiar
  };

  // Función combinada para ejecutar extractos y flujos de Tableau secuencialmente
  const handleCombinedTableauProcesses = () => {
    setConfirmMessage("¿Está seguro que desea ejecutar la actualización de objetos de Tableau Cloud?");
    setTableauOperation("combined");
    setOpenModalConfirmTableau(true);
  };

  const handleConfirmTableauOperation = async () => {
    setOpenModalConfirmTableau(false);
    setTableauLoading(true);
    setTableauProgress(0);

    try {
      if (tableauOperation === "combined") {
        console.log('🚀 Iniciando proceso asíncrono de Tableau...');
        
        // Iniciar proceso asíncrono
        const response = await startTableauCombinedAsync();
        
        if (response.success) {
          const jobId = response.data.extractJobId;
          setTableauJobId(jobId);
          
          console.log('✅ Proceso asíncrono iniciado:', response.data);
          
          // Comenzar monitoreo periódico
          await monitorTableauJob(jobId);
          
        } else {
          throw new Error(response.message || "Error iniciando actualización de objetos de Tableau");
        }
      }
    } catch (error) {
      console.error('❌ Error en proceso asíncrono de Tableau:', error);
      setMessageType("error");
      
      // Mejorar el manejo de errores para mostrar más información
      let errorMessage = "Error durante la ejecución de procesos de Tableau.";
      
      if (error.response?.data?.error) {
        errorMessage = `Error de Tableau: ${error.response.data.error}`;
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }
      
      setMessage(errorMessage);
      setTableauLoading(false);
      setOpenModalMessage(true);
    }
  };

  // Nueva función para monitorear el trabajo de Tableau
  const monitorTableauJob = async (jobId) => {
    let attempts = 0;
    const maxAttempts = 720; // 6 horas máximo (30 segundos * 720)
    
    const checkJob = async () => {
      try {
        attempts++;
        console.log(`🔄 Consultando estado del trabajo (intento ${attempts}/${maxAttempts})`);
        
        const response = await getTableauJobStatus(jobId);
        
        if (response.success) {
          const { status, progress } = response.data;
          setTableauProgress(progress);
          
          console.log(`📊 Progreso: ${progress}% - Estado: ${status}`);
          
          if (status === 'completado') {
            setMessage("Procesos de Tableau completados exitosamente. Extractos y flujos ejecutados correctamente.");
            setMessageType("success");
            setTableauLoading(false);
            setOpenModalMessage(true);
            return;
          } else if (status === 'error') {
            throw new Error("El proceso de Tableau falló. Revise los logs de Tableau para más detalles.");
          } else if (status === 'en_progreso') {
            // Continuar monitoreando si no hemos alcanzado el máximo de intentos
            if (attempts < maxAttempts) {
              setTimeout(checkJob, 30000); // Esperar 30 segundos antes del siguiente chequeo
            } else {
              throw new Error(`Timeout: El proceso no completó después de ${maxAttempts * 30 / 3600} horas`);
            }
          }
        } else {
          throw new Error(response.message || "Error consultando estado del trabajo");
        }
      } catch (error) {
        console.error('❌ Error monitoreando trabajo:', error);
        setMessageType("error");
        setMessage(`Error monitoreando proceso: ${error.message}`);
        setTableauLoading(false);
        setOpenModalMessage(true);
      }
    };
    
    // Iniciar el primer chequeo
    checkJob();
  };

  const handleCancelTableauOperation = () => {
    setOpenModalConfirmTableau(false);
    setTableauOperation("");
  };

  return (
    <div className="app-container bg-gray-50 min-h-screen">
      <Header />
      <div className="main-container flex">
        <Sidebar />
        <main className="main-content p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="mb-6 flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Carga de Información
                </h1>
                <p className="text-gray-600">
                  Carga y procesa archivos Excel con información histórica
                </p>
              </div>
              
              {/* Botón Tableau en esquina superior derecha */}
              <button
                onClick={handleCombinedTableauProcesses}
                disabled={loading || tableauLoading || !filesUploaded}
                className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <BarChart3 className="w-5 h-5" />
                Ejecutar Tableau
              </button>
            </div>

            <div className="space-y-6">
              {/* Card de configuración y carga */}
              <Card
                icon={FileSpreadsheet}
                title="Carga de Archivos Excel"
                subtitle="Seleccione múltiples archivos Excel para procesar"
              >
                <div className="space-y-6">
                  {/* Área de carga de archivos */}
                  <div className="space-y-2">
                    {selectedFiles.length === 0 ? (
                      <div
                        className={`drag-area ${isDragging ? "dragging" : ""}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                      >
                        <input
                          type="file"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          accept=".xlsx,.xls"
                          multiple
                          onChange={handleFileSelect}
                        />
                        <div className="icon-wrapper">
                          <FileSpreadsheet />
                        </div>
                        <div className="text-sm text-gray-600">
                          <span className="font-medium text-indigo-600">
                            Click para seleccionar múltiples archivos
                          </span>
                          <span> o arrastre los archivos aquí</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Archivos Excel (.xlsx, .xls) - Selección múltiple permitida
                        </p>
                      </div>
                    ) : (
                      /* Vista previa de múltiples archivos */
                      <div className="space-y-4">
                        {/* Resumen de archivos seleccionados */}
                        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
                              <span className="text-sm font-medium text-indigo-900">
                                Vista previa: {selectedFiles.length} archivo(s) seleccionado(s)
                              </span>
                            </div>
                            <span className="text-xs text-indigo-700">
                              {(selectedFiles.reduce((acc, file) => acc + file.size, 0) / 1024 / 1024).toFixed(2)} MB total
                            </span>
                          </div>
                        </div>

                        {/* Vista previa individual de cada archivo */}
                        <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                          {previewData.map((filePreview, index) => (
                            <div key={index} className="border border-gray-400 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
                              {/* Información del archivo */}
                              <div className="file-info mb-3">
                                <div className="file-name">
                                  <FileSpreadsheet className={`w-4 h-4 ${filePreview.hasError ? 'text-red-600' : 'text-green-600'}`} />
                                  <span className="text-sm font-medium text-gray-900">
                                    {filePreview.file.name}
                                  </span>
                                  {filePreview.hasError && (
                                    <span className="ml-2 px-2 py-1 text-xs bg-red-100 text-red-800 rounded">
                                      Con errores
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-gray-500">
                                    {filePreview.totalRows} registros
                                  </span>
                                  <span className="file-size">
                                    {(filePreview.file.size / 1024 / 1024).toFixed(2)} MB
                                  </span>
                                  <button
                                    onClick={() => handleRemoveFile(index)}
                                    className="remove-file-btn"
                                    title="Remover archivo"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              {/* Mensaje de error unificado */}
                              {filePreview.hasError && filePreview.cellErrors && filePreview.cellErrors.length > 0 && (
                                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded">
                                  <div className="text-sm font-medium text-red-800 mb-2">
                                    Se encontraron {filePreview.cellErrors.length}{filePreview.hasMoreErrors ? '+' : ''} error(es) en el archivo &quot;{filePreview.file.name}&quot;:
                                  </div>
                                  <ul className="text-xs text-red-700 space-y-1 ml-4 list-disc">
                                    {filePreview.cellErrors.map((error, errorIndex) => (
                                      <li key={errorIndex}>
                                        {error.message}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {/* Vista previa de datos */}
                              <div className="space-y-2">
                                <div className="table-container overflow-auto max-h-44 border border-gray-200 rounded">
                                  <table className="preview-table">
                                    <thead>
                                      <tr>
                                        <th className="text-center bg-gray-50 font-semibold">#</th>
                                        {filePreview.headers.map((header, headerIndex) => (
                                          <th key={headerIndex}>{header}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {filePreview.rows.map((row, rowIndex) => (
                                        <tr key={rowIndex}>
                                          <td className="text-center bg-gray-50 font-medium text-gray-600 text-xs">
                                            {rowIndex + 1}
                                          </td>
                                          {row.map((cell, cellIndex) => {
                                            // Verificar si esta celda tiene un error usando la nueva información de cellErrors
                                            const cellError = filePreview.cellErrors?.find(
                                              error => error.row === rowIndex && error.col === cellIndex
                                            );
                                            const hasError = !!cellError;
                                            
                                            // Función para detectar y convertir fechas de Excel
                                            const formatCellValue = (value) => {
                                              if (value === null || value === undefined || value === '') {
                                                return "-";
                                              }
                                              
                                              // Detectar si es un número serial de fecha de Excel
                                              if (typeof value === 'number' && value > 25000 && value < 100000) {
                                                // Convertir número serial de Excel a fecha
                                                const excelEpoch = new Date(1899, 11, 30); // 30 de diciembre de 1899
                                                const jsDate = new Date(excelEpoch.getTime() + value * 24 * 60 * 60 * 1000);
                                                
                                                // Formatear como DD/MM/YYYY
                                                const day = String(jsDate.getDate()).padStart(2, '0');
                                                const month = String(jsDate.getMonth() + 1).padStart(2, '0');
                                                const year = jsDate.getFullYear();
                                                
                                                return `${day}/${month}/${year}`;
                                              }
                                              
                                              return value;
                                            };
                                            
                                            // Crear el mensaje de tooltip con información detallada del error
                                            const getErrorTooltip = (cellError) => {
                                              if (!cellError) return "";
                                              
                                              let tooltip = `❌ ${cellError.message}`;
                                              if (cellError.expectedType) {
                                                tooltip += `\n📋 Tipo esperado: ${cellError.expectedType}`;
                                              }
                                              if (cellError.actualValue !== undefined) {
                                                tooltip += `\n💭 Valor actual: "${cellError.actualValue}"`;
                                              }
                                              return tooltip;
                                            };
                                            
                                            return (
                                              <td 
                                                key={cellIndex}
                                                className={hasError ? "error-cell" : ""}
                                                title={hasError ? getErrorTooltip(cellError) : ""}
                                                style={hasError ? {
                                                  position: 'relative',
                                                  cursor: 'help'
                                                } : {}}
                                              >
                                                {formatCellValue(cell)}
                                                {hasError && (
                                                  <span 
                                                    className="error-indicator" 
                                                    style={{
                                                      position: 'absolute',
                                                      top: '2px',
                                                      right: '2px',
                                                      color: '#dc2626',
                                                      fontSize: '10px',
                                                      fontWeight: 'bold'
                                                    }}
                                                  >
                                                    ⚠
                                                  </span>
                                                )}
                                              </td>
                                            );
                                          })}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Botones de acción */}
                        <div className="flex gap-2">
                          <button
                            onClick={handleUpload}
                            disabled={loading || tableauLoading || (previewData.length > 0 && previewData.every(fp => 
                              fp.hasError && (
                                (fp.errors && fp.errors.length > 0) || 
                                (fp.cellErrors && fp.cellErrors.length > 0)
                              )
                            ))}
                            className="btn-primary flex-1"
                          >
                            <Upload className="w-4 h-4" />
                            Cargar {selectedFiles.length} archivo(s)
                          </button>
                          
                          {/* Botón para agregar más archivos */}
                          <button
                            onClick={handleAddMoreFilesClick}
                            disabled={loading || tableauLoading}
                            className="btn-secondary"
                            title="Agregar más archivos"
                          >
                            Agregar más
                          </button>
                          
                          <button
                            onClick={resetForm}
                            disabled={loading || tableauLoading}
                            className="btn-secondary"
                          >
                            Limpiar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Mensajes de estado */}
                  <AnimatePresence>
                    {uploadStatus === "success" && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="status-message success"
                      >
                        <CheckCircle className="w-5 h-5" />
                        <span>Datos cargados correctamente</span>
                      </motion.div>
                    )}
                    {uploadStatus === "error" && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="status-message error"
                      >
                        <AlertCircle className="w-5 h-5" />
                        <span>Error al cargar el archivo</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Card>


            </div>
          </div>
        </main>
      </div>

      <ModalMessage
        isOpen={openModalMessage}
        onClose={handleCloseModal}
        message={message}
        textBtn1="Aceptar"
        btn1={handleCloseModal}
        type={messageType}
      />

      <ModalMessage
        isOpen={openModalConfirm}
        onClose={handleCancelUpload}
        message={confirmMessage}
        textBtn1="Continuar"
        textBtn2="Cancelar"
        btn1={handleConfirmUpload}
        btn2={handleCancelUpload}
        type="info"
        allowBackgroundClose={false}
      />

      <ModalMessage
        isOpen={openModalConfirmTableau}
        onClose={handleCancelTableauOperation}
        message={confirmMessage}
        textBtn1="Continuar"
        textBtn2="Cancelar"
        btn1={handleConfirmTableauOperation}
        btn2={handleCancelTableauOperation}
        type="info"
        allowBackgroundClose={false}
      />

      <ModalProgress
        title="Cargando archivos..."
        isOpen={loading}
      />

      <ModalProgress
        title={
          tableauOperation === "combined" 
            ? `Ejecutando procesos de Tableau... ${tableauProgress}%`
            : tableauOperation === "flows" 
              ? "Ejecutando flujos de Tableau..." 
              : "Generando extractos de Tableau..."
        }
        isOpen={tableauLoading}
      />
    </div>
  );
};

export default CargarInformacion;
