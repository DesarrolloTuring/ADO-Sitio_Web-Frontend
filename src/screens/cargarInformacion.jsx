import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { Card } from "../components/Card";
import LoadingSpinner from "../components/loading";
import ModalMessage from "../components/modalMessage";
import ModalProgress from "../components/modalProgress";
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
  // ========================================
  // CONFIGURACIÓN PARA SIMULACIÓN DE ERRORES
  // Cambia estos valores para probar diferentes escenarios
  // ========================================
  const SIMULATE_COLUMN_MISMATCH = false; // true = simula error de columnas no coincidentes
  const SIMULATE_DATA_TYPE_ERROR_SOME = false; // true = simula error de tipo de dato en algunos archivos (no inhabilita botón)
  const SIMULATE_DATA_TYPE_ERROR_ALL = false; // true = simula error de tipo de dato en todos los archivos (inhabilita botón)
  const SIMULATE_TABLE_NAME_MISMATCH = false;  // true = simula error de nombre de archivo no corresponde a tabla
  const SIMULATE_UPLOAD_ERROR = false;    // true = simula error durante la carga
  const SIMULATE_TABLEAU_FLOW_ERROR = true;  // true = simula error en flujos de Tableau
  const SIMULATE_TABLEAU_EXTRACT_ERROR = false; // true = simula error en extractos de Tableau
  // ========================================

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadStatus, setUploadStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewData, setPreviewData] = useState([]);
  const [openModalMessage, setOpenModalMessage] = useState(false);
  const [openModalConfirm, setOpenModalConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [confirmMessage, setConfirmMessage] = useState("");
  const [openModalConfirmTableau, setOpenModalConfirmTableau] = useState(false);
  const [tableauOperation, setTableauOperation] = useState("");
  const [tableauLoading, setTableauLoading] = useState(false);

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
      setProgress(0);
      setPreviewData([]);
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
      setProgress(0);
      await previewExcels(validFiles);
    } else if (invalidFiles.length > 0) {
      setUploadStatus("error");
      setSelectedFiles([]);
      setProgress(0);
      setPreviewData([]);
    }
  };

  const previewExcels = async (files) => {
    try {
      const filesPreviews = files.map((file, index) => {
        // Datos limpios (para caso exitoso y error de columnas)
        const cleanData = {
          headers: ["Nombre", "Fecha", "Monto", "Estado"],
          rows: [
            ["Juan Pérez", "2024-01-15", "$1,250.00", "Activo"],
            ["María García", "2024-01-16", "$2,100.50", "Pendiente"],
            ["Carlos López", "2024-01-17", "$850.75", "Activo"],
            ["Ana Rodríguez", "2024-01-18", "$3,200.00", "Completado"],
            ["Pedro Sánchez", "2024-01-19", "$1,875.25", "Activo"],
          ],
          totalRows: 150,
        };

        // Datos con errores (solo para error de tipos de datos)
        const dataWithErrors = {
          headers: ["Nombre", "Fecha", "Monto", "Estado"],
          rows: [
            ["Juan Pérez", "2024-01-15", "$1,250.00", "Activo"],
            ["María García", "2024-01-16", "$2,100.50", "Pendiente"],
            ["Carlos López", "2024-01-17", "TEXTO_INVÁLIDO", "Activo"], // Error en Monto
            ["Ana Rodríguez", "FECHA_INVÁLIDA", "$3,200.00", "Completado"], // Error en Fecha
            ["Pedro Sánchez", "2024-01-19", "$1,875.25", "Activo"],
          ],
          totalRows: 150,
          errors: [
            { row: 2, col: 2, message: "Valor no numérico" }, // fila 3, columna Monto (índice 2)
            { row: 3, col: 1, message: "Formato de fecha inválido" }, // fila 4, columna Fecha (índice 1)
          ],
        };

        // Simulación para cada archivo
        let previewData;
        let hasError = false;
        let errorMessage = "";

        // Alternamos errores entre archivos para demostración
        if (index === 1 && SIMULATE_COLUMN_MISMATCH) {
          previewData = cleanData;
          hasError = true;
          errorMessage = `Las columnas del archivo "${file.name}" no coinciden con la tabla destino. Se esperaban: [Nombre, Fecha, Monto, Estado] pero se encontraron: [Cliente, Periodo, Valor, Activo].`;
        } else if (SIMULATE_DATA_TYPE_ERROR_SOME && (index === 1 || index === 2)) {
          // Algunos archivos con errores (índices 1 y 2)
          previewData = dataWithErrors;
          hasError = true;
          errorMessage = `Error en los tipos de datos del archivo "${file.name}": La columna 'Monto' contiene valores no numéricos en la fila 3.`;
        } else if (SIMULATE_DATA_TYPE_ERROR_ALL) {
          // Todos los archivos con errores
          previewData = dataWithErrors;
          hasError = true;
          errorMessage = `Error en los tipos de datos del archivo "${file.name}": La columna 'Monto' contiene valores no numéricos en la fila 3.`;
        } else if (index === 0 && SIMULATE_TABLE_NAME_MISMATCH) {
          previewData = cleanData;
          hasError = true;
          errorMessage = `El nombre del archivo "${file.name}" no corresponde a ninguna tabla de destino válida. Verifique que el archivo corresponda a una tabla válida del sistema.`;
        } else {
          previewData = cleanData;
        }

        return {
          file,
          ...previewData,
          hasError,
          errorMessage
        };
      });

      setPreviewData(filesPreviews);
      
      // Si hay errores, mostrar mensaje del primer archivo con error
      const firstErrorFile = filesPreviews.find(fp => fp.hasError);
      if (firstErrorFile) {
        setMessage(firstErrorFile.errorMessage);
        setMessageType((SIMULATE_TABLE_NAME_MISMATCH) ? "warning" : "error");
        setOpenModalMessage(true);
      }
    } catch (error) {
      console.error("Error al leer los archivos:", error);
      setPreviewData([]);
      setMessage("Error al leer los archivos Excel. Verifique que los archivos no estén corruptos.");
      setMessageType("error");
      setOpenModalMessage(true);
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
    const filesWithDataErrors = previewData.filter(fp => fp.hasError && fp.errors && fp.errors.length > 0);
    const filesWithoutErrors = previewData.filter(fp => !fp.hasError || !fp.errors || fp.errors.length === 0);
    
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
      confirmationMessage = `Se cargarán ${filesWithoutErrors.length} archivo(s) válido(s). ${filesWithDataErrors.length} archivo(s) con errores serán omitidos.\n\n¿Desea continuar con la carga?`;
    } else {
      // Todos los archivos están bien
      confirmationMessage = `¿Está seguro que desea cargar ${selectedFiles.length} archivo(s)?`;
    }

    setConfirmMessage(confirmationMessage);
    setOpenModalConfirm(true);
  };

  const handleConfirmUpload = async () => {
    setOpenModalConfirm(false);
    setLoading(true);
    setProgress(0);

    try {
      // Calcular archivos válidos (sin errores de datos)
      const filesWithoutErrors = previewData.filter(fp => !fp.hasError || !fp.errors || fp.errors.length === 0);
      const validFilesCount = filesWithoutErrors.length;

      // Simulación de progreso de carga
      for (let i = 0; i <= 100; i += 10) {
        setProgress(i);
        await new Promise((resolve) => setTimeout(resolve, 200)); // Simula el tiempo de procesamiento
        
        // Simular error durante la carga (cuando llega al 50%)
        if (SIMULATE_UPLOAD_ERROR && i === 50) {
          throw new Error("Error de conexión con la base de datos. Por favor, verifique la conexión e intente nuevamente.");
        }
      }

      setUploadStatus("success");
      setMessage(`${validFilesCount} archivo(s) cargado(s) correctamente`);
      setMessageType("success");
      setOpenModalMessage(true);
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
    setProgress(0);
    setPreviewData([]);
  };

  const handleTableauFlows = () => {
    setTableauOperation("flows");
    setConfirmMessage("¿Está seguro que desea ejecutar los flujos de Tableau?");
    setOpenModalConfirmTableau(true);
  };

  const handleTableauExtracts = () => {
    setTableauOperation("extracts");
    setConfirmMessage("¿Está seguro que desea ejecutar los extractos de Tableau?");
    setOpenModalConfirmTableau(true);
  };

  const handleConfirmTableauOperation = async () => {
    setOpenModalConfirmTableau(false);
    setTableauLoading(true);

    try {
      // Simulación de tiempo de procesamiento
      await new Promise((resolve) => setTimeout(resolve, 3000));
      
      if (tableauOperation === "flows") {
        if (SIMULATE_TABLEAU_FLOW_ERROR) {
          throw new Error("Error de conexión con Tableau Server. Verifique las credenciales y la conectividad del servidor.");
        }
        setMessage("Flujos de Tableau ejecutados exitosamente.");
      } else {
        if (SIMULATE_TABLEAU_EXTRACT_ERROR) {
          throw new Error("Error al generar extractos: Memoria insuficiente en el servidor.");
        }
        setMessage("Extractos de Tableau generados exitosamente.");
      }
      
      setMessageType("success");
    } catch (error) {
      setMessage(`Error al ejecutar ${tableauOperation === "flows" ? "flujos" : "extractos"} de Tableau: ${error.message}`);
      setMessageType("error");
    } finally {
      setTableauLoading(false);
      setOpenModalMessage(true);
    }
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
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Carga de Información
              </h1>
              <p className="text-gray-600">
                Carga y procesa archivos Excel con información histórica
              </p>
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
                    <label className="block text-sm font-medium text-gray-700">
                      Archivos Excel (múltiple selección)
                    </label>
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
                                {selectedFiles.length} archivo(s) seleccionado(s)
                              </span>
                            </div>
                            <span className="text-xs text-indigo-700">
                              {(selectedFiles.reduce((acc, file) => acc + file.size, 0) / 1024 / 1024).toFixed(2)} MB total
                            </span>
                          </div>
                        </div>

                        {/* Vista previa individual de cada archivo */}
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                          {previewData.map((filePreview, index) => (
                            <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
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

                              {/* Mensaje de error si existe */}
                              {filePreview.hasError && filePreview.errorMessage && (
                                <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                                  {filePreview.errorMessage}
                                </div>
                              )}

                              {/* Vista previa de datos */}
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xs font-medium text-gray-700">
                                    Vista Previa - {filePreview.file.name}
                                  </h4>
                                  <span className="text-xs text-gray-500">
                                    {filePreview.totalRows} registros
                                  </span>
                                </div>
                                <div className="table-container overflow-auto max-h-32 border border-gray-200 rounded">
                                  <table className="preview-table">
                                    <thead>
                                      <tr>
                                        {filePreview.headers.map((header, headerIndex) => (
                                          <th key={headerIndex}>{header}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {filePreview.rows.slice(0, 3).map((row, rowIndex) => (
                                        <tr key={rowIndex}>
                                          {row.map((cell, cellIndex) => {
                                            // Verificar si esta celda tiene un error
                                            const hasError = filePreview.errors?.some(
                                              error => error.row === rowIndex && error.col === cellIndex
                                            );
                                            const errorInfo = filePreview.errors?.find(
                                              error => error.row === rowIndex && error.col === cellIndex
                                            );
                                            
                                            return (
                                              <td 
                                                key={cellIndex}
                                                className={hasError ? "error-cell" : ""}
                                                title={hasError ? errorInfo.message : ""}
                                              >
                                                {cell || "-"}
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
                            disabled={loading || tableauLoading || (previewData.length > 0 && previewData.every(fp => fp.hasError && fp.errors && fp.errors.length > 0))}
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

              {/* Card de operaciones Tableau */}
              <Card
                icon={BarChart3}
                title="Operaciones Tableau"
                subtitle="Ejecute flujos de trabajo y extractos de datos en Tableau"
              >
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Una vez cargados los archivos, puede ejecutar las siguientes operaciones en Tableau:
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Botón Ejecutar Flujos de Tableau */}
                    <button
                      onClick={handleTableauFlows}
                      disabled={loading || tableauLoading || selectedFiles.length === 0}
                      className="btn-primary flex items-center justify-center gap-3 px-6 py-4"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/>
                      </svg>
                      Ejecutar Flujos de Tableau
                    </button>

                    {/* Botón Ejecutar Extractos de Tableau */}
                    <button
                      onClick={handleTableauExtracts}
                      disabled={loading || tableauLoading || selectedFiles.length === 0}
                      className="btn-primary flex items-center justify-center gap-3 px-6 py-4"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
                      </svg>
                      Ejecutar Extractos de Tableau
                    </button>
                  </div>

                  {/* Información adicional */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start space-x-2">
                      <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-blue-900">Información</p>
                        <p className="text-xs text-blue-700 mt-1">
                          Los botones se habilitarán automáticamente cuando haya archivos cargados exitosamente. 
                          Los flujos procesan los datos mientras que los extractos generan reportes actualizados.
                        </p>
                      </div>
                    </div>
                  </div>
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
        title={tableauOperation === "flows" ? "Ejecutando flujos de Tableau..." : "Generando extractos de Tableau..."}
        isOpen={tableauLoading}
      />
    </div>
  );
};

export default CargarInformacion;
