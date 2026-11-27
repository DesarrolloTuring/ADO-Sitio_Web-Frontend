import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiDatabase,
  FiPlus,
  FiSearch,
  FiEdit3,
  FiTrash2,
  FiChevronDown,
  FiChevronUp,
  FiX,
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
  obtenerClavesForaneas,
} from "../api/adminCatalogos";
import CatalogosFase2 from "../components/catalogosFase2/CatalogosFase2";
import SelectorFase from "../components/catalogosFase2/SelectorFase";

// Fase 2 de catálogos: se muestra a quien tiene el permiso Ver_CatalogosFase2.
const PERMISO_FASE2 = "Ver_CatalogosFase2";

const AdministradorCatalogos = () => {
  const { user } = useAuth();
  const FASE2_VISIBLE = Boolean(user?.permisos?.includes(PERMISO_FASE2));
  const [fase, setFase] = useState(1);
  const [tipoTabla, setTipoTabla] = useState("");
  const [nombreTabla, setNombreTabla] = useState("");
  const [tablasDisponibles, setTablasDisponibles] = useState([]);
  const [tiposCatalogo, setTiposCatalogo] = useState([]);
  const [catalogos, setCatalogos] = useState([]);
  const [metadatos, setMetadatos] = useState([]);
  const [clavesForaneas, setClavesForaneas] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchColumn, setSearchColumn] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState("info");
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
  const [sortConfig, setSortConfig] = useState({
    key: "",
    direction: "asc",
  });
  const [sortMenuOpen, setSortMenuOpen] = useState(null);
  const [menuAnchorRect, setMenuAnchorRect] = useState(null);

  // Ref para el input de búsqueda
  const searchInputRef = useRef(null);
  
  // Ref para mantener la posición del scroll horizontal de la tabla
  const tableScrollRef = useRef(null);
  const scrollPositionRef = useRef(0);
  
  // Refs para mantener valores actualizados sin causar re-renders
  const nombreTablaRef = useRef(nombreTabla);
  const paginationRef = useRef(pagination);
  
  // Actualizar refs cuando cambien los valores
  useEffect(() => {
    nombreTablaRef.current = nombreTabla;
  }, [nombreTabla]);
  
  useEffect(() => {
    paginationRef.current = pagination;
  }, [pagination]);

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
        // console.log("Respuesta de obtenerTiposTabla:", response);

        if (response && !response.error && response.tipos) {
          // console.log("Tipos de tabla obtenidos:", response.tipos);
          setTiposCatalogo(response.tipos);

          // Seleccionar la primera opción por defecto
          if (response.tipos.length > 0) {
            setTipoTabla(response.tipos[0].id);
          }
        } else {
          // console.error("Error: respuesta sin tipos:", response);
          setModalMessage(response?.error || "Error al cargar tipos de tabla");
          setModalType("error");
        }
      } catch (error) {
        console.error("Error al cargar tipos de tabla:", error);
        setModalMessage("Error al cargar tipos de tabla");
        setModalType("error");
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

      // console.log("Cargando catálogos para tipo:", tipoTabla);

      try {
        setLoading(true);

        // Usar la nueva función de la API
        const data = await obtenerCatalogosPorTipo(tipoTabla);
        // console.log("Respuesta de obtenerCatalogosPorTipo:", data);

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

          // Seleccionar la primera tabla por defecto
          if (tablasFormateadas.length > 0) {
            setNombreTabla(tablasFormateadas[0].nombre);
          }
        } else {
          console.error("Error en respuesta");
          setTablasDisponibles([]);
        }
      } catch (error) {
        console.error("Error al cargar catálogos:", error);
        setModalMessage(
          `Error al cargar catálogos disponibles: ${error.message}`
        );
        setModalType("error");
        setTablasDisponibles([]);
      } finally {
        setLoading(false);
      }
    };
    cargarTablas();
  }, [tipoTabla]);

  // Filtrar registros localmente - optimizado con useMemo
  const catalogosFiltrados = useMemo(() => {
    if (!catalogos.length) {
      return [];
    }

    let filtrados = catalogos;

    // Verificar si la tabla tiene columna de estatus y si el usuario es admin
    const tieneColumnaEstatus = metadatos.some(
      (col) => col.nombre === "DN_ESTATUS_CODIGO"
    );
    const isAdminCatalogos = user?.permisos?.includes("Admin_Catalogos");

    // Solo filtrar registros inactivos si la tabla tiene columna de estatus Y el usuario NO es Admin_Catalogos
    if (tieneColumnaEstatus && !isAdminCatalogos) {
      filtrados = filtrados.filter((record) => {
        const estatus = record.DN_ESTATUS_CODIGO;
        return estatus === 1 || estatus === true;
      });
    }

    // Filtrar por término de búsqueda
    if (searchTerm.trim()) {
      if (searchColumn) {
        // Filtrar por columna específica
        filtrados = catalogos.filter((record) => {
          const valor = record[searchColumn];
          if (valor === null || valor === undefined) return false;

          // Convertir a string para búsqueda
          const valorString = String(valor).toLowerCase();
          const terminoBusqueda = searchTerm.toLowerCase();

          return valorString.includes(terminoBusqueda);
        });
      } else {
        // Filtrar por todas las columnas disponibles
        filtrados = catalogos.filter((record) => {
          return Object.keys(record).some((key) => {
            const valor = record[key];
            if (valor === null || valor === undefined) return false;

            const valorString = String(valor).toLowerCase();
            const terminoBusqueda = searchTerm.toLowerCase();

            return valorString.includes(terminoBusqueda);
          });
        });
      }
    }

    return filtrados;
  }, [catalogos, searchTerm, searchColumn, metadatos, user]); // Agregada dependencia de user

  // Ordenamiento local - memoizado para evitar re-renders innecesarios
  const catalogosOrdenados = useMemo(() => {
    if (!sortConfig.key) return catalogosFiltrados;

    const sorted = [...catalogosFiltrados].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      // Manejar valores nulos/undefined
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      // Comparar números
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }

      // Comparar strings
      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();

      if (sortConfig.direction === 'asc') {
        return aStr.localeCompare(bStr);
      } else {
        return bStr.localeCompare(aStr);
      }
    });

    return sorted;
  }, [catalogosFiltrados, sortConfig]);

  // Opciones del selector de columnas - memoizado para evitar re-renders
  const columnOptions = useMemo(() => {
    return metadatos.map((col) => ({
      value: col.nombre,
      label: col.nombre.startsWith("SK_")
        ? "ID"
        : col.nombre.replace(/^(DX_|DN_|KN_)/, ""),
    }));
  }, [metadatos]);

  // Headers de la tabla - memoizados para evitar re-renders
  const tableHeaders = useMemo(() => {
    return metadatos.map((columna) => ({
      key: columna.nombre,
      label: columna.nombre.startsWith("SK_")
        ? "ID"
        : columna.nombre.replace(/^(DX_|DN_|KN_)/, ""),
      nombre: columna.nombre,
      tipo: columna.tipo,
    }));
  }, [metadatos]);

  // Función para cargar datos de la tabla
  const cargarDatos = useCallback(async () => {
    const tabla = nombreTablaRef.current;
    const pag = paginationRef.current;
    
    if (!tabla) {
      setCatalogos([]);
      return;
    }

    try {
      setLoading(true);

      // Usar la nueva función para obtener datos reales
      const options = {
        page: pag.page,
        limit: pag.limit,
        // searchTerm: searchTerm, // Removido - ahora se filtra localmente
        // searchColumn: searchColumn, // Removido - ahora se filtra localmente
        // orderBy: removido - ahora se ordena localmente
      };

      const response = await obtenerDatosTabla(tabla, options);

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
        setModalType("error");
      }
    } catch (error) {
      console.error("Error al cargar datos:", error);
      setModalMessage(`Error al cargar datos: ${error.message}`);
      setModalType("error");
      setCatalogos([]);
    } finally {
      setLoading(false);
    }
  }, []); // Sin dependencias - usa refs para valores actualizados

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
          setModalType("error");
        }
      } catch (error) {
        console.error("Error al cargar tablas:", error);
        setModalMessage(`Error al cargar tablas: ${error.message}`);
        setModalType("error");
        setTablasDisponibles([]);
      } finally {
        setLoading(false);
      }
    };
    cargarTablas();
  }, [tipoTabla]);

  // Resetear búsqueda cuando cambia la tabla
  useEffect(() => {
    setSearchTerm("");
    setSearchColumn("");
    setSortConfig({ key: "", direction: "asc" });
  }, [nombreTabla]);

  const handleSortMenuToggle = (columnKey, event) => {
    // Guardar la posición actual del scroll antes de actualizar el estado
    if (tableScrollRef.current) {
      scrollPositionRef.current = tableScrollRef.current.scrollLeft;
    }

    const isOpening = sortMenuOpen !== columnKey;
    if (isOpening && event?.currentTarget) {
      setMenuAnchorRect(event.currentTarget.getBoundingClientRect());
    } else {
      setMenuAnchorRect(null);
    }

    setSortMenuOpen(sortMenuOpen === columnKey ? null : columnKey);
  };

  const closeSortMenu = () => {
    setMenuAnchorRect(null);
    setSortMenuOpen(null);
  };

  const handleSort = (columnKey, direction) => {
    if (!columnKey) return;
    setSortConfig({
      key: columnKey,
      direction: direction,
    });
    closeSortMenu();
  };

  const renderSortMenu = (columnKey) => {
    if (sortMenuOpen !== columnKey || !menuAnchorRect) return null;

    const menuWidth = 140;
    const margin = 8;
    const maxLeft = Math.max(margin, window.innerWidth - menuWidth - margin);
    const left = Math.min(menuAnchorRect.left, maxLeft);
    const top = menuAnchorRect.bottom + 6;

    return createPortal(
      <div
        className="z-9999 w-36 bg-white border border-gray-200 rounded-lg shadow-2xl"
        style={{ position: "fixed", top, left }}
      >
        <button
          type="button"
          onClick={() => handleSort(columnKey, "asc")}
          className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors ${
            sortConfig.key === columnKey && sortConfig.direction === "asc"
              ? "bg-indigo-50 text-indigo-700"
              : "hover:bg-gray-100 text-gray-700"
          }`}
        >
          <FiChevronUp
            className={`w-3 h-3 ${
              sortConfig.key === columnKey && sortConfig.direction === "asc"
                ? "text-indigo-600"
                : "text-gray-400"
            }`}
          />
          Ascendente
        </button>
        <button
          type="button"
          onClick={() => handleSort(columnKey, "desc")}
          className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 border-t border-gray-100 transition-colors ${
            sortConfig.key === columnKey && sortConfig.direction === "desc"
              ? "bg-indigo-50 text-indigo-700"
              : "hover:bg-gray-100 text-gray-700"
          }`}
        >
          <FiChevronDown
            className={`w-3 h-3 ${
              sortConfig.key === columnKey && sortConfig.direction === "desc"
                ? "text-indigo-600"
                : "text-gray-400"
            }`}
          />
          Descendente
        </button>
      </div>,
      document.body
    );
  };

  // Restaurar la posición del scroll cuando sortMenuOpen cambia
  useEffect(() => {
    if (tableScrollRef.current && scrollPositionRef.current !== undefined) {
      tableScrollRef.current.scrollLeft = scrollPositionRef.current;
    }
  }, [sortMenuOpen]);

  // Cerrar menú de ordenamiento al hacer clic afuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Si el click es en un botón del menú de ordenamiento, no cerrar
      if (event.target.closest('th button') || event.target.closest('th div')) {
        return;
      }
      if (sortMenuOpen) {
        closeSortMenu();
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [sortMenuOpen]);

  // Mantener foco en el input de búsqueda durante la escritura
  useEffect(() => {
    if (
      searchInputRef.current &&
      searchTerm &&
      document.activeElement !== searchInputRef.current
    ) {
      // Solo restaurar foco si el input existe, hay texto, y no tiene foco actualmente
      const timeoutId = setTimeout(() => {
        if (searchInputRef.current && searchTerm) {
          searchInputRef.current.focus();
          // Mantener la posición del cursor al final
          searchInputRef.current.setSelectionRange(
            searchTerm.length,
            searchTerm.length
          );
        }
      }, 10);

      return () => clearTimeout(timeoutId);
    }
  }, [searchTerm]);

  // Cargar datos cuando cambia la tabla
  useEffect(() => {
    if (nombreTabla) {
      cargarDatos();
    }
  }, [nombreTabla]); // Removido cargarDatos de las dependencias - se ejecuta solo cuando cambia nombreTabla
  useEffect(() => {
    const cargarMetadatos = async () => {
      if (!nombreTabla) {
        setMetadatos([]);
        setClavesForaneas({});
        return;
      }

      try {
        const [metadatosResponse, clavesResponse] = await Promise.all([
          obtenerMetadatosTabla(nombreTabla),
          obtenerClavesForaneas(nombreTabla),
        ]);

        // Cargar metadatos
        if (
          metadatosResponse &&
          metadatosResponse.success &&
          metadatosResponse.metadatos
        ) {
          setMetadatos(metadatosResponse.metadatos);
        } else {
          setMetadatos([]);
        }

        // Cargar claves foráneas
        if (clavesResponse && clavesResponse.success && clavesResponse.data) {
          setClavesForaneas(clavesResponse.data);
        } else {
          setClavesForaneas({});
        }
      } catch (error) {
        console.error("Error al cargar metadatos y claves foráneas:", error);
        setMetadatos([]);
        setClavesForaneas({});
      }
    };

    cargarMetadatos();
  }, [nombreTabla]);

  const handleAddRecord = () => {
    if (!nombreTabla) {
      setModalMessage(
        "Debes seleccionar una tabla antes de agregar un registro."
      );
      setModalType("warning");
      return;
    }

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
          initialData[col.nombre] = 1; // Activo por defecto como entero
        } else if (
          clavesForaneas[col.nombre] &&
          clavesForaneas[col.nombre].values.length > 0
        ) {
          // Para claves foráneas, usar el primer valor válido disponible
          initialData[col.nombre] = clavesForaneas[col.nombre].values[0].value;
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

    // Mantener DN_ESTATUS_CODIGO como entero (0 o 1) para consistencia
    if (normalizedRecord.DN_ESTATUS_CODIGO !== undefined) {
      // Asegurar que se mantenga como entero
      normalizedRecord.DN_ESTATUS_CODIGO = Number(
        normalizedRecord.DN_ESTATUS_CODIGO
      );
    }

    // Convertir otros campos booleanos (tipo bit) si existen, pero NO DN_ESTATUS_CODIGO
    metadatos.forEach((col) => {
      if (
        col.tipo.includes("bit") &&
        col.nombre !== "DN_ESTATUS_CODIGO" &&
        normalizedRecord[col.nombre] !== undefined
      ) {
        normalizedRecord[col.nombre] =
          normalizedRecord[col.nombre] === 1 ||
          normalizedRecord[col.nombre] === true;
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
        setModalType("error");
        return;
      }
      const recordId = record[idColumn.nombre];
      if (!recordId) {
        setModalMessage("No se pudo obtener el ID del registro");
        setModalType("error");
        return;
      }

      // Verificar si el usuario es Admin_Catalogos para determinar el tipo de eliminación
      const isAdminCatalogos = user?.permisos?.includes("Admin_Catalogos");
      const tieneColumnaEstatus = metadatos.some(
        (col) => col.nombre === "DN_ESTATUS_CODIGO"
      );

      let message, actionText;
      if (isAdminCatalogos) {
        message =
          "¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer y el registro será eliminado permanentemente de la base de datos.";
        actionText = "Eliminar";
      } else if (tieneColumnaEstatus) {
        message =
          "¿Estás seguro de que deseas desactivar este registro? El registro será marcado como inactivo.";
        actionText = "Desactivar";
      } else {
        message =
          "No se puede eliminar este registro. Contacte al administrador.";
        actionText = "Eliminar";
      }

      const newDeleteConfirmation = {
        show: true,
        record: record,
        recordId: recordId,
        message: message,
        type: "warning",
        textBtn1: actionText,
        textBtn2: "Cancelar",
        btn1: () => handleConfirmDelete(recordId),
        btn2: handleCancelDelete,
        colorBtn2: "#6b7280",
      };
      setDeleteConfirmation(newDeleteConfirmation);
    } catch (error) {
      setModalMessage(error.message || "Error al preparar eliminación");
      setModalType("error");
    }
  };

  const handleConfirmDelete = async (recordId) => {
    try {
      if (!recordId) {
        setModalMessage(
          "Error: No se pudo obtener el ID del registro para eliminar"
        );
        setModalType("error");
        return;
      }
      const response = await eliminarRegistro(nombreTabla, recordId);
      if (response.success) {
        // Mostrar mensaje apropiado según el tipo de eliminación recibido del backend
        setModalMessage(
          response.message || "Operación completada correctamente"
        );
        setModalType("success");
        await cargarDatos();
      } else {
        setModalMessage(
          response.message || "Error al eliminar el registro, consulte los logs"
        );
        setModalType("error");
      }
    } catch (error) {
      setModalMessage(
        error.message || "Error al eliminar el registro, consulte los logs"
      );
      setModalType("error");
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
      setModalType("warning");
      return;
    }

    if (metadatos.length === 0) {
      setModalMessage("No se pudieron cargar los metadatos de la tabla");
      setModalType("error");
      return;
    }

    try {
      // Preparar los datos para guardar
      let datosParaGuardar = { ...formData };

      // Verificar si la tabla tiene columna de estatus
      const tieneColumnaEstatus = metadatos.some(
        (col) => col.nombre === "DN_ESTATUS_CODIGO"
      );
      // const isAdminCatalogos = user?.permisos?.includes('Admin_Catalogos');

      // Para nuevos registros, establecer estatus por defecto solo si no se especificó
      if (
        !editingRecord &&
        tieneColumnaEstatus &&
        !("DN_ESTATUS_CODIGO" in datosParaGuardar)
      ) {
        datosParaGuardar.DN_ESTATUS_CODIGO = 1; // Activo por defecto para nuevos registros
      }

      // Para registros existentes, solo preservar el valor del formulario
      // (ya no forzamos que sea activo)

      let response;
      if (editingRecord) {
        // Obtener el ID del registro en edición
        const idColumn = metadatos.find((col) => col.nombre.startsWith("SK_"));
        if (!idColumn) {
          setModalMessage("No se pudo identificar la columna ID");
          setModalType("error");
          return;
        }
        const recordId = editingRecord[idColumn.nombre];
        response = await actualizarRegistro(
          nombreTabla,
          recordId,
          datosParaGuardar
        );
      } else {
        response = await crearRegistro(nombreTabla, datosParaGuardar);
      }

      // Cerrar el modal de formulario siempre
      setModalOpen(false);
      setEditingRecord(null);
      setFormData({});

      if (response.success) {
        setModalMessage(
          editingRecord
            ? "Registro actualizado correctamente"
            : "Registro creado correctamente"
        );
        setModalType("success");
        // Recargar datos solo en caso de éxito
        await cargarDatos();
      } else {
        setModalMessage(
          response.message || "Error al guardar el registro, consulte los logs"
        );
        setModalType("error");
      }
    } catch (error) {
      console.error("Error al guardar:", error);
      setModalMessage(
        error.message || "Error al guardar el registro, consulte los logs"
      );
      setModalType("error");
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

    // Campo especial para estatus - SOLO para Admin_Catalogos
    if (columna.nombre === "DN_ESTATUS_CODIGO") {
      // Solo mostrar para usuarios con permisos de Admin_Catalogos
      if (!isAdmin) {
        return null;
      }

      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estado del registro
          </label>
          <select
            value={valor === 1 ? "1" : "0"}
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: parseInt(e.target.value),
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="1">Activo</option>
            <option value="0">Inactivo</option>
          </select>
        </div>
      );
    }

    // Campos de clave foránea - mostrar como select con valores válidos
    if (
      clavesForaneas[columna.nombre] &&
      clavesForaneas[columna.nombre].values.length > 0
    ) {
      const fkData = clavesForaneas[columna.nombre];
      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {nombreAmigable} ({fkData.referencedTable})
          </label>
          <select
            value={valor || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: parseInt(e.target.value),
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {fkData.values.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label} (ID: {option.value})
              </option>
            ))}
          </select>
          {fkData.error && (
            <p className="text-sm text-red-600 mt-1">
              Error al cargar opciones: {fkData.error}
            </p>
          )}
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
            className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${""}`}
            placeholder={`Ingrese ${nombreAmigable.toLowerCase()}`}
            maxLength={columna.longitudMaxima || undefined}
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
            className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${""}`}
            placeholder={`Ingrese ${nombreAmigable.toLowerCase()}`}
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

            {FASE2_VISIBLE && fase === 2 && (
              <CatalogosFase2 fase={fase} onCambiarFase={setFase} />
            )}

            {/* Data Management Card */}
            {(!FASE2_VISIBLE || fase === 1) && (
            <Card
              title={`Búsqueda y Gestión de Catálogos${
                nombreTabla ? `: ${nombreTabla}` : ""
              }`}
              subtitle="Configure los parámetros y administre los registros del catálogo seleccionado"
              icon={FiDatabase}
            >
              {FASE2_VISIBLE && (
                <SelectorFase fase={fase} onCambiar={setFase} />
              )}

              {/* Filtros principales */}
              <div className="flex gap-4 mb-6 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de tabla
                  </label>
                  <div className="relative">
                    <select
                      className="w-full px-4 h-12 pl-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
                      value={tipoTabla}
                      onChange={(e) => setTipoTabla(e.target.value)}
                    >
                      <option value="" disabled>
                        Seleccionar tipo
                      </option>
                      {tiposCatalogo.map((tipo) => (
                        <option key={tipo.id} value={tipo.id}>
                          {tipo.descripcion}
                        </option>
                      ))}
                    </select>
                    <FiDatabase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tabla
                  </label>
                  <div className="relative">
                    <select
                      className="w-full px-4 h-12 pl-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
                      value={nombreTabla}
                      onChange={(e) => setNombreTabla(e.target.value)}
                      disabled={!tipoTabla || tablasDisponibles.length === 0}
                    >
                      <option value="" disabled>
                        Seleccionar tabla
                      </option>
                      {tablasDisponibles.map((tabla) => (
                        <option key={tabla.nombre} value={tabla.nombre}>
                          {tabla.nombre}
                        </option>
                      ))}
                    </select>
                    <FiDatabase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Selector de columna para búsqueda */}
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buscar por columna
                  </label>
                  <div className="relative">
                    <select
                      className="w-full px-4 h-12 pl-10 pr-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
                      value={searchColumn}
                      onChange={(e) => setSearchColumn(e.target.value)}
                      disabled={metadatos.length === 0}
                    >
                      <option value="" disabled>
                        Buscar por columna
                      </option>
                      {columnOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Input de búsqueda */}
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buscar registros
                  </label>
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Buscar registros..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 h-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      autoComplete="off"
                      autoFocus={false}
                      spellCheck={false}
                    />
                  </div>
                </div>

                <div className="shrink-0">
                  <button
                    onClick={handleAddRecord}
                    className="px-4 py-3 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200"
                  >
                    <FiPlus className="w-4 h-4 inline mr-2" />
                    Agregar Registro
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <div ref={tableScrollRef} className="overflow-x-auto max-h-96">
                  <table className="w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        {tableHeaders.map((header) => {
                          const isActive = sortConfig.key === header.nombre;
                          const direction = sortConfig.direction;
                          const isMenuOpen = sortMenuOpen === header.nombre;
                          return (
                            <th
                              key={header.key}
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider relative"
                            >
                              <button
                                type="button"
                                onClick={(event) => handleSortMenuToggle(header.nombre, event)}
                                className="flex items-center gap-1 hover:text-gray-700"
                              >
                                <span>{header.label}</span>
                                <span className="flex flex-col">
                                  <FiChevronUp
                                    className={`w-3 h-3 ${
                                      isActive && direction === "asc"
                                        ? "text-gray-700"
                                        : "text-gray-300"
                                    }`}
                                  />
                                  <FiChevronDown
                                    className={`w-3 h-3 -mt-1 ${
                                      isActive && direction === "desc"
                                        ? "text-gray-700"
                                        : "text-gray-300"
                                    }`}
                                  />
                                </span>
                              </button>
                              {isMenuOpen && renderSortMenu(header.nombre)}
                            </th>
                          );
                        })}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td
                            colSpan={tableHeaders.length + 1}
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
                            colSpan={tableHeaders.length + 1}
                            className="px-6 py-8 text-center text-gray-500"
                          >
                            Seleccione una tabla para ver los registros
                          </td>
                        </tr>
                      ) : catalogosOrdenados.length === 0 &&
                        !searchTerm.trim() ? (
                        <tr>
                          <td
                            colSpan={tableHeaders.length + 1}
                            className="px-6 py-8 text-center text-gray-500"
                          >
                            No hay registros disponibles
                          </td>
                        </tr>
                      ) : catalogosOrdenados.length === 0 &&
                        searchTerm.trim() ? (
                        <tr>
                          <td
                            colSpan={tableHeaders.length + 1}
                            className="px-6 py-8 text-center text-gray-500"
                          >
                            {`No se encontraron registros que coincidan con "${searchTerm}"${
                              searchColumn
                                ? ` en la columna ${
                                    searchColumn.startsWith("SK_")
                                      ? "ID"
                                      : searchColumn.replace(
                                          /^(DX_|DN_|KN_)/,
                                          ""
                                        )
                                  }`
                                : ""
                            }`}
                          </td>
                        </tr>
                      ) : (
                        catalogosOrdenados.map((record, index) => {
                          // Determinar si el registro está inactivo
                          const isInactivo =
                            metadatos.some(
                              (col) => col.nombre === "DN_ESTATUS_CODIGO"
                            ) &&
                            (record.DN_ESTATUS_CODIGO === 0 ||
                              record.DN_ESTATUS_CODIGO === false);

                          return (
                            <tr
                              key={record[tableHeaders[0]?.key] || index}
                              className={`transition-colors duration-200 ${
                                isInactivo
                                  ? "hover:bg-red-50 bg-red-25 opacity-70"
                                  : "hover:bg-gray-50"
                              }`}
                            >
                              {tableHeaders.map((header) => (
                                <td
                                  key={header.key}
                                  className={`px-6 py-4 whitespace-nowrap text-sm ${
                                    isInactivo
                                      ? "text-gray-500"
                                      : "text-gray-900"
                                  }`}
                                >
                                  {header.nombre === "DN_ESTATUS_CODIGO" ? (
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        record[header.nombre] === true ||
                                        record[header.nombre] === 1
                                          ? "bg-green-100 text-green-800"
                                          : "bg-red-100 text-red-800"
                                      }`}
                                    >
                                      {record[header.nombre] === true ||
                                      record[header.nombre] === 1
                                        ? "Activo"
                                        : "Inactivo"}
                                    </span>
                                  ) : (
                                    record[header.nombre]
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
                                    title={
                                      user?.permisos?.includes(
                                        "Admin_Catalogos"
                                      )
                                        ? "Eliminar permanentemente"
                                        : "Desactivar"
                                    }
                                  >
                                    <FiTrash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>
            )}
          </div>
        </main>
      </div>

      {/* Modales fuera de la estructura principal */}
      {/* Modal para agregar/editar */}
      <AnimatePresence>
        {modalOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center modal-backdrop"
            style={{
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
              zIndex: 10001,
            }}
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 p-6 max-h-[90vh] overflow-hidden flex flex-col"
              style={{ zIndex: 10002 }}
              onClick={(e) => e.stopPropagation()} // Prevenir que el click en el modal cierre el modal
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingRecord
                    ? `Editar Registro - ${nombreTabla}`
                    : `Agregar Registro - ${nombreTabla}`}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                >
                  <FiX className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                <div className="space-y-4 pr-2">
                  {metadatos.length > 0 ? (
                    metadatos.map((columna) => renderCampoDinamico(columna))
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto mb-2"></div>
                      <p>Cargando estructura de la tabla...</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleSaveRecord()}
                  disabled={metadatos.length === 0}
                  className="flex-1 px-4 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {editingRecord ? "Actualizar" : "Agregar"}
                </button>
                <button
                  onClick={() => setModalOpen(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                  disabled={metadatos.length === 0}
                >
                  Cancelar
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
            setModalType("info"); // Reset tipo al cerrar
          }
        }}
        message={
          deleteConfirmation.show ? deleteConfirmation.message : modalMessage
        }
        type={deleteConfirmation.show ? deleteConfirmation.type : modalType}
        textBtn1={
          deleteConfirmation.show ? deleteConfirmation.textBtn1 : "Aceptar"
        }
        textBtn2={
          deleteConfirmation.show ? deleteConfirmation.textBtn2 : undefined
        }
        btn1={() => {
          if (deleteConfirmation.show) {
            deleteConfirmation.btn1();
          } else {
            setModalMessage("");
            setModalType("info"); // Reset tipo al aceptar
          }
        }}
        btn2={
          deleteConfirmation.show
            ? () => {
                deleteConfirmation.btn2();
              }
            : undefined
        }
        allowBackgroundClose={true}
      />
    </div>
  );
};

export default AdministradorCatalogos;
