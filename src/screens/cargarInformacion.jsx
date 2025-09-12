import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { Card } from "../components/Card";
import LoadingSpinner from "../components/loading";
import ModalMessage from "../components/modalMessage";
import "../css/generalModulos.css";
import "../css/cargarInformacion.css";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { FaGalacticSenate } from "react-icons/fa";

const CargarInformacion = () => {
  // ========================================
  // CONFIGURACIÓN PARA SIMULACIÓN DE ERRORES
  // Cambia estos valores para probar diferentes escenarios
  // ========================================
  const SIMULATE_COLUMN_MISMATCH = false; // true = simula error de columnas no coincidentes
  const SIMULATE_DATA_TYPE_ERROR = false; // true = simula error de tipo de dato incorrecto
  const SIMULATE_UPLOAD_ERROR = true;    // true = simula error durante la carga
  // ========================================

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedModel, setSelectedModel] = useState("datos-historicos");
  const [selectedCategory, setSelectedCategory] = useState("lineas-financieras");
  const [progress, setProgress] = useState(0);
  const [previewData, setPreviewData] = useState(null);
  const [openModalMessage, setOpenModalMessage] = useState(false);
  const [openModalConfirm, setOpenModalConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  // Función para obtener las opciones de tabla según el modelo seleccionado
  const getTableOptions = () => {
    switch (selectedModel) {
      case "datos-historicos":
        return [
          { value: "lineas-financieras", label: "Líneas financieras" },
          { value: "indicadores", label: "Indicadores" },
        ];
      case "datos-socios":
        return [{ value: "macroeconomicos", label: "Macroeconómicos" }];
      default:
        return [];
    }
  };

  const handleModelChange = (event) => {
    setSelectedModel(event.target.value);
    setSelectedCategory(""); // Reset tabla al cambiar modelo
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    validateFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    validateFile(file);
  };

  const validateFile = async (file) => {
    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];

    if (file && allowedTypes.includes(file.type)) {
      setSelectedFile(file);
      setUploadStatus("");
      setProgress(0);
      await previewExcel();
    } else {
      setUploadStatus("error");
      setSelectedFile(null);
      setProgress(0);
      setPreviewData(null);
      setMessage("Por favor seleccione un archivo Excel válido (.xlsx o .xls)");
      setMessageType("error");
      setOpenModalMessage(true);
    }
  };

  const previewExcel = async () => {
    try {
      // Datos limpios (para caso exitoso y error de columnas)
      const cleanData = {
        headers: ["ID", "Nombre", "Fecha", "Monto", "Estado"],
        rows: [
          ["001", "Juan Pérez", "2024-01-15", "$1,250.00", "Activo"],
          ["002", "María García", "2024-01-16", "$2,100.50", "Pendiente"],
          ["003", "Carlos López", "2024-01-17", "$850.75", "Activo"],
          ["004", "Ana Rodríguez", "2024-01-18", "$3,200.00", "Completado"],
          ["005", "Pedro Sánchez", "2024-01-19", "$1,875.25", "Activo"],
        ],
        totalRows: 150,
      };

      // Datos con errores (solo para error de tipos de datos)
      const dataWithErrors = {
        headers: ["ID", "Nombre", "Fecha", "Monto", "Estado"],
        rows: [
          ["001", "Juan Pérez", "2024-01-15", "$1,250.00", "Activo"],
          ["002", "María García", "2024-01-16", "$2,100.50", "Pendiente"],
          ["003", "Carlos López", "2024-01-17", "TEXTO_INVÁLIDO", "Activo"], // Error en Monto
          ["004", "Ana Rodríguez", "FECHA_INVÁLIDA", "$3,200.00", "Completado"], // Error en Fecha
          ["005", "Pedro Sánchez", "2024-01-19", "$1,875.25", "Activo"],
        ],
        totalRows: 150,
        errors: [
          { row: 2, col: 3, message: "Valor no numérico" }, // fila 3, columna Monto (índice 3)
          { row: 3, col: 2, message: "Formato de fecha inválido" }, // fila 4, columna Fecha (índice 2)
        ],
      };

      // Simulación de error: columnas no coinciden con la tabla destino
      if (SIMULATE_COLUMN_MISMATCH) {
        // Mostrar vista previa normal (datos limpios) pero con mensaje de advertencia
        setPreviewData(cleanData);
        setMessage(
          `Las columnas del archivo no coinciden con la tabla destino. Se esperaban: [ID, Nombre, Fecha, Monto, Estado] pero se encontraron: [Id, Codigo, Cliente, Periodo, Valor, Activo].`
        );
        setMessageType("warning");
        setOpenModalMessage(true);
        return;
      }

      // Simulación de error: tipo de dato incorrecto
      if (SIMULATE_DATA_TYPE_ERROR) {
        // Datos con errores marcados para resaltar en rojo
        setPreviewData(dataWithErrors);
        setMessage(
          `Error en los tipos de datos: La columna 'Monto' contiene valores no numéricos en la fila 3. La columna 'Fecha' tiene formato inválido en la fila 4.`
        );
        setMessageType("error");
        setOpenModalMessage(true);
        return;
      }

      // Caso exitoso - datos limpios
      setPreviewData(cleanData);
    } catch (error) {
      console.error("Error al leer el archivo:", error);
      setPreviewData(null);
      setMessage(
        "Error al leer el archivo Excel. Verifique que el archivo no esté corrupto."
      );
      setMessageType("error");
      setOpenModalMessage(true);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Seleccione un archivo antes de continuar.");
      setMessageType("warning");
      setOpenModalMessage(true);
      return;
    }

    // Mostrar modal de confirmación
    setOpenModalConfirm(true);
  };

  const handleConfirmUpload = async () => {
    setOpenModalConfirm(false);
    setLoading(true);
    setProgress(0);

    try {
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
      setMessage("Datos cargados correctamente");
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
    setSelectedFile(null);
    setUploadStatus("");
    setProgress(0);
    setPreviewData(null);
    setSelectedCategory("");
    setSelectedModel("");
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
                title="Configuración de Carga"
                subtitle="Seleccione la tabla destino y el archivo a procesar"
              >
                <div className="space-y-6">
                  {/* Selectores en fila: Modelo y Tabla */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Selector de modelo de destino */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Modelo de destino
                      </label>
                      <select
                        value={selectedModel}
                        onChange={handleModelChange}
                        className="custom-select w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-sm"
                      >
                        <option value="" disabled>
                          --Seleccione un modelo--
                        </option>
                        <option value="datos-historicos">
                          Datos históricos
                        </option>
                        <option value="datos-socios">Datos de socios</option>
                      </select>
                    </div>

                    {/* Selector de categoría */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Tabla destino
                      </label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        disabled={!selectedModel}
                        className="custom-select w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                      >
                        <option value="" disabled>
                          {!selectedModel
                            ? "--Primero seleccione un modelo--"
                            : "--Seleccione una tabla--"}
                        </option>
                        {getTableOptions().map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Área de carga de archivo */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Archivo Excel
                    </label>
                    {!selectedFile ? (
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
                          onChange={handleFileSelect}
                        />
                        <div className="icon-wrapper">
                          <FileSpreadsheet />
                        </div>
                        <div className="text-sm text-gray-600">
                          <span className="font-medium text-indigo-600">
                            Click para seleccionar
                          </span>
                          <span> o arrastre el archivo aquí</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Archivos Excel (.xlsx, .xls)
                        </p>
                      </div>
                    ) : (
                      /* Vista previa integrada */
                      <div className="border border-gray-200 rounded-lg p-4 bg-white">
                        {/* Información del archivo */}
                        <div className="file-info mb-4">
                          <div className="file-name">
                            <FileSpreadsheet className="w-4 h-4 text-green-600" />
                            <span className="text-sm font-medium text-gray-900">
                              {selectedFile.name}
                            </span>
                          </div>
                          <span className="file-size">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                        </div>

                        {/* Vista previa de datos */}
                        {previewData && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-medium text-gray-700">
                                Vista Previa de Datos
                              </h4>
                              <span className="text-xs text-gray-500">
                                {previewData.totalRows} registros
                              </span>
                            </div>
                            <div className="table-container overflow-auto max-h-48 border border-gray-200 rounded">
                              <table className="preview-table">
                                <thead>
                                  <tr>
                                    {previewData.headers.map(
                                      (header, index) => (
                                        <th key={index}>{header}</th>
                                      )
                                    )}
                                  </tr>
                                </thead>
                                <tbody>
                                  {previewData.rows.map((row, rowIndex) => (
                                    <tr key={rowIndex}>
                                      {row.map((cell, cellIndex) => {
                                        // Verificar si esta celda tiene un error
                                        const hasError = previewData.errors?.some(
                                          error => error.row === rowIndex && error.col === cellIndex
                                        );
                                        const errorInfo = previewData.errors?.find(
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
                        )}

                        {/* Barra de progreso */}
                        {loading && (
                          <div className="space-y-2 mt-4">
                            <div className="flex justify-between text-xs text-gray-600">
                              <span>Cargando...</span>
                              <span>{progress}%</span>
                            </div>
                            <div className="progress-container">
                              <div
                                className="progress-bar"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Botones de acción */}
                        <div className="flex gap-2 mt-4">
                          <button
                            onClick={handleUpload}
                            disabled={loading || (previewData?.errors && previewData.errors.length > 0)}
                            className="btn-primary flex-1"
                          >
                            <Upload className="w-4 h-4" />
                            Cargar datos
                          </button>
                          <button
                            onClick={resetForm}
                            disabled={loading}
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
        message="Presiona Continuar para confirmar que deseas cargar los datos."
        textBtn1="Continuar"
        textBtn2="Cancelar"
        btn1={handleConfirmUpload}
        btn2={handleCancelUpload}
        type="info"
        allowBackgroundClose={false}
      />
    </div>
  );
};

export default CargarInformacion;
