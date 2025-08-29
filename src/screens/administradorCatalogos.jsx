import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiDatabase,
  FiPlus,
  FiSearch,
  FiEdit3,
  FiTrash2,
  FiFilter,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import ModalMessage from "../components/modalMessage";
import { useAuth } from "../context/AuthContext";
import {
  obtenerTiposTabla,
  obtenerCatalogosPorTipo,
  obtenerDatosTabla,
  obtenerMetadatosTabla,
  crearRegistro,
  actualizarRegistro,
  eliminarRegistro,
} from "../api/adminCatalogos";

const AdministradorCatalogos = () => {
  const { user } = useAuth();
  const [tipoTabla, setTipoTabla] = useState("");
  const [nombreTabla, setNombreTabla] = useState("");
  const [tablasDisponibles, setTablasDisponibles] = useState([]);
  const [tiposCatalogo, setTiposCatalogo] = useState([]);
  const [catalogos, setCatalogos] = useState([]);
  const [metadatos, setMetadatos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchColumn, setSearchColumn] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    orden: 0,
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    show: false,
    record: null,
    recordId: null,
    message: "",
    type: "info",
    textBtn1: "",
    textBtn2: "",
    btn1: null,
    btn2: null,
    colorBtn2: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
    trigger: false,
  });

  // Card component similar to other modules
  const Card = (
    { children, className = "", icon: Icon, title, subtitle } // eslint-disable-line react/prop-types
  ) => (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`}
    >
      {(title || Icon) && (
        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
          {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            )}
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          </div>
        </div>
      )}
      {children}
    </div>
  );

  // Cargar tipos de catálogo al inicializar
  useEffect(() => {
    const cargarTipos = async () => {
      try {
        console.log("Cargando tipos de tabla...");
        const response = await obtenerTiposTabla();
        console.log("Respuesta de obtenerTiposTabla:", response);

        if (response && !response.error && response.tipos) {
          console.log("Tipos de tabla obtenidos:", response.tipos);
          setTiposCatalogo(response.tipos);
        } else {
          console.error("Error: respuesta sin tipos:", response);
          setModalMessage(response?.error || "Error al cargar tipos de tabla");
        }
      } catch (error) {
        console.error("Error al cargar tipos de tabla:", error);
        setModalMessage("Error al cargar tipos de tabla");
      }
    };
    cargarTipos();
  }, []);

  // Cargar tablas disponibles cuando cambia el tipo - USANDO CATÁLOGOS REALES
  useEffect(() => {
    const cargarTablas = async () => {
      if (!tipoTabla) {
        console.log("No hay tipo de tabla seleccionado");
        setTablasDisponibles([]);
        return;
      }

      console.log("Cargando catálogos para tipo:", tipoTabla);

      try {
        setLoading(true);

        // Usar la nueva función de la API
        const data = await obtenerCatalogosPorTipo(tipoTabla);
        console.log("Respuesta de obtenerCatalogosPorTipo:", data);

        let tablasFormateadas = [];
        if (data && !data.error && data.catalogos) {
          tablasFormateadas = data.catalogos.map((catalogo) => ({
            nombre: catalogo.nombre,
            descripcion: catalogo.nombre,
            tipo: data.tipoTabla.descripcion,
            visible: catalogo.visible,
            estatus: catalogo.estatus,
          }));
          setTablasDisponibles(tablasFormateadas);
        } else {
          console.error(
            "Error en respuesta:",
            data?.error || "Respuesta sin catálogos"
          );
          setTablasDisponibles([]);
        }
      } catch (error) {
        console.error("Error al cargar catálogos:", error);
        setModalMessage(
          `Error al cargar catálogos disponibles: ${error.message}`
        );
        setTablasDisponibles([]);
      } finally {
        setLoading(false);
      }
    };
    cargarTablas();
  }, [tipoTabla]);

  // Debug para monitorear cambios en deleteConfirmation
  useEffect(() => {
  // ...existing code...
  }, [deleteConfirmation]);

  // Función para cargar datos de la tabla
  const cargarDatos = useCallback(async () => {
    if (!nombreTabla) {
      setCatalogos([]);
      return;
    }

    try {
      setLoading(true);

      // Usar la nueva función para obtener datos reales
      const options = {
        page: pagination.page,
        limit: pagination.limit,
        searchTerm: searchTerm,
        searchColumn: searchColumn,
      };

      const response = await obtenerDatosTabla(nombreTabla, options);

      if (response && response.success && response.data) {
        setCatalogos(response.data);
        setPagination((prev) => ({
          ...prev,
          total: response.total || 0,
          totalPages: response.totalPaginas || 0,
        }));
      } else {
        setCatalogos([]);
        setModalMessage(response?.message || "No se pudieron cargar los datos");
      }
    } catch (error) {
      console.error("Error al cargar datos:", error);
      setModalMessage(`Error al cargar datos: ${error.message}`);
      setCatalogos([]);
    } finally {
      setLoading(false);
    }
  }, [
    nombreTabla,
    pagination.page,
    pagination.limit,
    searchTerm,
    searchColumn,
  ]);

  // Cargar tablas disponibles cuando cambia el tipo
  useEffect(() => {
    const cargarTablas = async () => {
      if (!tipoTabla) {
        setTablasDisponibles([]);
        return;
      }

      try {
        setLoading(true);
        const response = await obtenerCatalogosPorTipo(tipoTabla);

        if (response && response.success && response.catalogos) {
          setTablasDisponibles(response.catalogos);
        } else {
          setTablasDisponibles([]);
          setModalMessage(
            response?.message || "No se pudieron cargar las tablas"
          );
        }
      } catch (error) {
        console.error("Error al cargar tablas:", error);
        setModalMessage(`Error al cargar tablas: ${error.message}`);
        setTablasDisponibles([]);
      } finally {
        setLoading(false);
      }
    };
    cargarTablas();
  }, [tipoTabla]);

  // Cargar datos cuando cambian los parámetros de búsqueda o paginación
  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);
  useEffect(() => {
    const cargarMetadatos = async () => {
      if (!nombreTabla) {
        setMetadatos([]);
        return;
      }

      try {
        const response = await obtenerMetadatosTabla(nombreTabla);
        console.log("Cargando metadatos para:", nombreTabla, ": ", response);

        if (response && response.success && response.metadatos) {
          setMetadatos(response.metadatos);
        } else {
          console.error("Error en respuesta de metadatos:", response);
          setMetadatos([]);
        }
      } catch (error) {
        console.error("Error al cargar metadatos:", error);
        setMetadatos([]);
      }
    };

    cargarMetadatos();
  }, [nombreTabla]);

  const handleAddRecord = () => {
    // Crear un objeto vacío con todas las columnas de la tabla
    const initialData = {};
    metadatos.forEach((col) => {
      // No incluir campos de ID ni auditoría
      if (
        !col.nombre.startsWith("SK_") &&
        !col.nombre.includes("UsuarioCreacion") &&
        !col.nombre.includes("FechaCreacion") &&
        !col.nombre.includes("UsuarioModificacion") &&
        !col.nombre.includes("FechaModificacion")
      ) {
        // Valores por defecto según tipo de dato
        if (col.nombre === "DN_ESTATUS_CODIGO") {
          initialData[col.nombre] = true; // Activo por defecto
        } else if (
          col.tipo.includes("int") ||
          col.tipo.includes("decimal") ||
          col.tipo.includes("numeric")
        ) {
          initialData[col.nombre] = 0;
        } else if (col.tipo.includes("bit")) {
          initialData[col.nombre] = false;
        } else if (col.tipo.includes("date") || col.tipo.includes("datetime")) {
          initialData[col.nombre] = "";
        } else {
          initialData[col.nombre] = "";
        }
      }
    });

    setEditingRecord(null);
    setFormData(initialData);
    setModalOpen(true);
  };

  const handleEditRecord = (record) => {
    // Normalizar valores del registro para el formulario
    const normalizedRecord = { ...record };

    // Convertir valores de estatus a booleanos
    if (normalizedRecord.DN_ESTATUS_CODIGO !== undefined) {
      normalizedRecord.DN_ESTATUS_CODIGO = normalizedRecord.DN_ESTATUS_CODIGO === 1 || normalizedRecord.DN_ESTATUS_CODIGO === true;
    }

    // Convertir otros campos booleanos si existen
    metadatos.forEach((col) => {
      if (col.tipo.includes("bit") && normalizedRecord[col.nombre] !== undefined) {
        normalizedRecord[col.nombre] = normalizedRecord[col.nombre] === 1 || normalizedRecord[col.nombre] === true;
      }
    });

    setEditingRecord(record); // Usar el registro original
    setFormData(normalizedRecord);
    setModalOpen(true);
  };

  const handleDeleteRecord = async (record) => {
    if (!nombreTabla || !record) {
      return;
    }
    try {
      const idColumn = metadatos.find((col) => col.nombre.startsWith("SK_"));
      if (!idColumn) {
        setModalMessage("No se pudo identificar la columna ID");
        return;
      }
      const recordId = record[idColumn.nombre];
      if (!recordId) {
        setModalMessage("No se pudo obtener el ID del registro");
        return;
      }
      const newDeleteConfirmation = {
        show: true,
        record: record,
        recordId: recordId,
        message: "¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer.",
        type: "warning",
        textBtn1: "Cancelar",
        textBtn2: "Eliminar",
        btn1: handleCancelDelete,
        btn2: () => handleConfirmDelete(recordId, record),
        colorBtn2: "red",
      };
      setDeleteConfirmation(newDeleteConfirmation);
    } catch (error) {
      setModalMessage(error.message || "Error al preparar eliminación");
    }
  };

  const handleConfirmDelete = async (recordId, record) => {
    try {
      if (!recordId) {
        setModalMessage("Error: No se pudo obtener el ID del registro para eliminar");
        return;
      }
      const response = await eliminarRegistro(nombreTabla, recordId);
      if (response.success) {
        setModalMessage("Registro eliminado correctamente");
        await cargarDatos();
      } else {
        setModalMessage(response.message || "Error al eliminar el registro");
      }
    } catch (error) {
      setModalMessage(error.message || "Error al eliminar el registro");
    } finally {
      setDeleteConfirmation({
        show: false,
        record: null,
        recordId: null,
        message: "",
        type: "info",
        textBtn1: "",
        textBtn2: "",
        btn1: null,
        btn2: null,
        colorBtn2: "",
      });
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirmation({
      show: false,
      record: null,
      recordId: null,
      message: "",
      type: "info",
      textBtn1: "",
      textBtn2: "",
      btn1: null,
      btn2: null,
      colorBtn2: "",
    });
  };

  const handleSaveRecord = async () => {
    if (!nombreTabla) {
      setModalMessage("No hay tabla seleccionada");
      return;
    }

    if (metadatos.length === 0) {
      setModalMessage("No se pudieron cargar los metadatos de la tabla");
      return;
    }

    try {
      let response;
      if (editingRecord) {
        // Obtener el ID del registro en edición
        const idColumn = metadatos.find((col) => col.nombre.startsWith("SK_"));
        if (!idColumn) {
          setModalMessage("No se pudo identificar la columna ID");
          return;
        }
        const recordId = editingRecord[idColumn.nombre];
        response = await actualizarRegistro(nombreTabla, recordId, formData);
      } else {
        response = await crearRegistro(nombreTabla, formData);
      }

      if (response.success) {
        setModalMessage(
          editingRecord
            ? "Registro actualizado correctamente"
            : "Registro creado correctamente"
        );
        setModalOpen(false);
        setEditingRecord(null);
        setFormData({});
        // Recargar datos
        await cargarDatos();
      } else {
        setModalMessage(response.message || "Error al guardar el registro");
      }
    } catch (error) {
      console.error("Error al guardar:", error);
      setModalMessage(error.message || "Error al guardar el registro");
    }
  };

  // Función para obtener el nombre amigable de una columna
  const getNombreAmigable = (columnaNombre) => {
    if (columnaNombre.startsWith("SK_")) {
      return "ID";
    }
    return columnaNombre.replace(/^(DX_|DN_|KN_)/, "");
    // return columnaNombre.replace(/^(DX_|DN_|KN_)/, '').replace(/Dsc$/, '');
  };

  // Función para renderizar un campo de formulario dinámicamente
  const renderCampoDinamico = (columna) => {
    const nombreAmigable = getNombreAmigable(columna.nombre);
    const valor = formData[columna.nombre] || "";

    // Verificar permisos del usuario
    const isAdmin = user?.permisos?.includes("Admin_Catalogos");
    const isReadOnly = editingRecord && nombreAmigable.endsWith("Dsc");

    // No mostrar campos de ID (SK_) para usuarios no administradores
    if (columna.nombre.startsWith("SK_") && !isAdmin) {
      return null;
    }

    // No mostrar campos de auditoría
    if (
      columna.nombre.includes("UsuarioCreacion") ||
      columna.nombre.includes("FechaCreacion") ||
      columna.nombre.includes("UsuarioModificacion") ||
      columna.nombre.includes("FechaModificacion")
    ) {
      return null;
    }

    // Campo especial para estatus
    if (columna.nombre === "DN_ESTATUS_CODIGO") {
      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {nombreAmigable}
          </label>
          <select
            value={valor === true || valor === 1 ? true : false}
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: e.target.value === "true",
              })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
              isReadOnly ? "bg-gray-100 cursor-not-allowed" : ""
            }`}
            disabled={isReadOnly}
          >
            <option value={true}>Activo</option>
            <option value={false}>Inactivo</option>
          </select>
        </div>
      );
    }

    // Campos de texto
    if (
      columna.tipo.includes("varchar") ||
      columna.tipo.includes("nvarchar") ||
      columna.tipo.includes("text")
    ) {
      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {nombreAmigable}
          </label>
          <input
            type="text"
            value={valor}
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: e.target.value,
              })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
              isReadOnly ? "bg-gray-100 cursor-not-allowed" : ""
            }`}
            placeholder={`Ingrese ${nombreAmigable.toLowerCase()}`}
            maxLength={columna.longitudMaxima || undefined}
            readOnly={isReadOnly}
          />
        </div>
      );
    }

    // Campos numéricos
    if (
      columna.tipo.includes("int") ||
      columna.tipo.includes("decimal") ||
      columna.tipo.includes("numeric")
    ) {
      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {nombreAmigable}
          </label>
          <input
            type="number"
            value={valor}
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: columna.tipo.includes("int")
                  ? parseInt(e.target.value) || 0
                  : parseFloat(e.target.value) || 0,
              })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
              isReadOnly ? "bg-gray-100 cursor-not-allowed" : ""
            }`}
            placeholder={`Ingrese ${nombreAmigable.toLowerCase()}`}
            readOnly={isReadOnly}
          />
        </div>
      );
    }

    // Campos de fecha
    if (columna.tipo.includes("date") || columna.tipo.includes("datetime")) {
      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {nombreAmigable}
          </label>
          <input
            type={
              columna.tipo.includes("date") &&
              !columna.tipo.includes("datetime")
                ? "date"
                : "datetime-local"
            }
            value={
              valor
                ? new Date(valor)
                    .toISOString()
                    .slice(
                      0,
                      columna.tipo.includes("date") &&
                        !columna.tipo.includes("datetime")
                        ? 10
                        : 16
                    )
                : ""
            }
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: e.target.value,
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      );
    }

    // Campos booleanos
    if (columna.tipo.includes("bit")) {
      return (
        <div key={columna.nombre}>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={valor === true || valor === 1}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  [columna.nombre]: e.target.checked,
                })
              }
              className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <span className="text-sm font-medium text-gray-700">
              {nombreAmigable}
            </span>
          </label>
        </div>
      );
    }

    // Campo por defecto (texto)
    return (
      <div key={columna.nombre}>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {nombreAmigable}
        </label>
        <input
          type="text"
          value={valor}
          onChange={(e) =>
            setFormData({
              ...formData,
              [columna.nombre]: e.target.value,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder={`Ingrese ${nombreAmigable.toLowerCase()}`}
        />
      </div>
    );
  };

  return (
    <div className="app-container">
      <Header />
      <div className="main-container">
        <Sidebar />
        <main className="main-content p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Administrador de Catálogos
                </h1>
                <p className="text-gray-600">
                  Gestiona los catálogos de dimensiones y tablas de hechos
                </p>
              </div>
            </div>

            {/* Filters Card */}
            <Card
              title="Filtros de Búsqueda"
              subtitle="Configure los parámetros de consulta"
              icon={FiFilter}
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de tabla
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                    value={tipoTabla}
                    onChange={(e) => setTipoTabla(e.target.value)}
                  >
                    <option value="">Seleccionar tipo</option>
                    {tiposCatalogo.map((tipo) => (
                      <option key={tipo.id} value={tipo.id}>
                        {tipo.descripcion}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tabla
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                    value={nombreTabla}
                    onChange={(e) => setNombreTabla(e.target.value)}
                    disabled={!tipoTabla || tablasDisponibles.length === 0}
                  >
                    <option value="">Seleccionar tabla</option>
                    {tablasDisponibles.map((tabla) => (
                      <option key={tabla.nombre} value={tabla.nombre}>
                        {tabla.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </Card>

            {/* Data Management Card */}
            <Card
              title="Gestión de Registros"
              subtitle="Administre los registros del catálogo seleccionado"
              icon={FiDatabase}
            >
              {/* Filtro de columna y búsqueda */}
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2 flex-1 max-w-md">
                  {/* Selector de columna para búsqueda */}
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 min-w-[120px]"
                    value={searchColumn}
                    onChange={(e) => setSearchColumn(e.target.value)}
                    disabled={metadatos.length === 0}
                  >
                    <option value="">Todas las columnas</option>
                    {metadatos.map((col) => (
                      <option key={col.nombre} value={col.nombre}>
                        {col.nombre.startsWith("SK_")
                          ? "ID"
                          : col.nombre.replace(/^(DX_|DN_|KN_)/, "")}
                      </option>
                    ))}
                  </select>
                  {/* Input de búsqueda */}
                  <div className="relative flex-1">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar registros..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                    />
                  </div>
                </div>
                <button
                  onClick={handleAddRecord}
                  className="ml-4 flex items-center gap-2 px-4 py-2 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200"
                >
                  <FiPlus className="w-4 h-4" />
                  Agregar Registro
                </button>
              </div>

              {/* Table */}
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        {metadatos.map((columna) => (
                          <th
                            key={columna.nombre}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {columna.nombre.startsWith("SK_")
                              ? "ID"
                              : columna.nombre.replace(/^(DX_|DN_|KN_)/, "")}
                          </th>
                        ))}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td
                            colSpan={metadatos.length + 1}
                            className="px-6 py-8 text-center"
                          >
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                              <span className="ml-2 text-gray-500">
                                Cargando...
                              </span>
                            </div>
                          </td>
                        </tr>
                      ) : !nombreTabla ? (
                        <tr>
                          <td
                            colSpan={metadatos.length + 1}
                            className="px-6 py-8 text-center text-gray-500"
                          >
                            Seleccione una tabla para ver los registros
                          </td>
                        </tr>
                      ) : catalogos.length === 0 ? (
                        <tr>
                          <td
                            colSpan={metadatos.length + 1}
                            className="px-6 py-8 text-center text-gray-500"
                          >
                            No hay registros disponibles
                          </td>
                        </tr>
                      ) : (
                        catalogos.map((record, index) => (
                          <motion.tr
                            key={record[metadatos[0]?.nombre] || index}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="hover:bg-gray-50 transition-colors duration-200"
                          >
                            {metadatos.map((columna) => (
                              <td
                                key={columna.nombre}
                                className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                              >
                                {columna.nombre === "DN_ESTATUS_CODIGO" ? (
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                      record[columna.nombre] === true ||
                                      record[columna.nombre] === 1
                                        ? "bg-green-100 text-green-800"
                                        : "bg-red-100 text-red-800"
                                    }`}
                                  >
                                    {record[columna.nombre] === true ||
                                    record[columna.nombre] === 1
                                      ? "Activo"
                                      : "Inactivo"}
                                  </span>
                                ) : (
                                  record[columna.nombre]
                                )}
                              </td>
                            ))}
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleEditRecord(record)}
                                  className="text-indigo-600 hover:text-indigo-900 p-1 hover:bg-indigo-100 rounded transition-colors duration-200"
                                  title="Editar"
                                >
                                  <FiEdit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteRecord(record)}
                                  className="text-red-600 hover:text-red-900 p-1 hover:bg-red-100 rounded transition-colors duration-200"
                                  title="Eliminar"
                                >
                                  <FiTrash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>

            {/* Modal para agregar/editar */}
            <AnimatePresence>
              {modalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 p-6 max-h-[90vh] overflow-hidden flex flex-col"
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      {editingRecord
                        ? `Editar Registro - ${nombreTabla}`
                        : `Agregar Registro - ${nombreTabla}`}
                    </h3>

                    <div className="flex-1 overflow-y-auto">
                      <div className="space-y-4 pr-2">
                        {metadatos.length > 0 ? (
                          metadatos.map((columna) =>
                            renderCampoDinamico(columna)
                          )
                        ) : (
                          <div className="text-center text-gray-500 py-8">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto mb-2"></div>
                            <p>Cargando estructura de la tabla...</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => setModalOpen(false)}
                        className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                        disabled={metadatos.length === 0}
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => handleSaveRecord()}
                        disabled={metadatos.length === 0}
                        className="px-4 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
                      >
                        {editingRecord ? "Actualizar" : "Agregar"}
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Modal de mensaje */}
            <ModalMessage
              isOpen={deleteConfirmation.show || !!modalMessage}
              onClose={() => {
                if (deleteConfirmation.show) {
                  handleCancelDelete();
                } else {
                  setModalMessage("");
                }
              }}
              message={deleteConfirmation.show ? deleteConfirmation.message : modalMessage}
              type={deleteConfirmation.show ? deleteConfirmation.type : "info"}
              textBtn1={deleteConfirmation.show ? deleteConfirmation.textBtn1 : "Aceptar"}
              textBtn2={deleteConfirmation.show ? deleteConfirmation.textBtn2 : undefined}
              btn1={() => {
                if (deleteConfirmation.show) {
                  deleteConfirmation.btn1();
                } else {
                  setModalMessage("");
                }
              }}
              btn2={deleteConfirmation.show ? () => {
                deleteConfirmation.btn2();
              } : undefined}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdministradorCatalogos;
