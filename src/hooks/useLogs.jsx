import { useState, useEffect, useCallback, useMemo } from "react";
import { obtenerLogs, exportarLogs } from "../api/logs";

// Función para formatear la fecha
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      return "Fecha inválida";
    }

    const offsetMs = date.getTimezoneOffset() * 60 * 1000;
    const adjustedDate = new Date(date.getTime() + offsetMs);

    return adjustedDate.toLocaleString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  } catch (error) {
    return error.message || "N/A";
  }
};

// Pestaña propia de Carga y Edición (se puede ocultar con VITE_LOGS_PESTANA_CARGA=false para verlos solo en "Todos los Eventos").
export const LOGS_PESTANA_CARGA = import.meta.env.VITE_LOGS_PESTANA_CARGA !== "false";

// Módulos que muestra cada pestaña que filtra por módulo.
const MODULOS_POR_PESTANA = {
  adminCatalogos: "Admin. Catalogos",
  cargaEdicion: "Carga de datos,Edición de datos",
};

// Acciones que escribe el backend: "Carga X enviada a QA: tablero T, 2026 Octubre, 12 registros" → "T · 2026 Octubre".
const ubicacionDelTexto = (texto) => {
  const tablero = texto.match(/tablero (.+?)(?:,|$)/);
  if (!tablero) return "—";
  const periodo = texto.match(/\b(\d{4} [A-Za-zÁÉÍÓÚáéíóú]+)/);
  return periodo ? `${tablero[1]} · ${periodo[1]}` : tablero[1];
};

// Separa del texto de la acción el grupo, tablero, periodo, ID y ambiente (para la pestaña Carga y Edición).
const enriquecerEvento = (registro) => {
  const texto = registro.DX_Accion || "";
  const m = texto.match(/^(TABLEAU_\w+) · (.+?) · (\d{4} \w+): (.*)$/);
  const accion = m ? m[4].charAt(0).toUpperCase() + m[4].slice(1) : texto;
  const ref = (texto.match(/MOV_\d{8}_\d{6}_[0-9a-fA-F]{32}/) || texto.match(/ASU-D-S\d+/) || ["—"])[0];
  const ambiente = /Producción/.test(accion) ? "Producción" : /QA/.test(accion) ? "QA" : "—";
  return {
    ...registro,
    detalle: {
      ubicacion: m ? `${m[1]} · ${m[2]} · ${m[3]}` : ubicacionDelTexto(texto),
      accion,
      ref,
      ambiente,
    },
  };
};

// Fase de un evento de catálogos: los de fase 2 empiezan con "Fase 2".
const faseDeEvento = (registro) => (String(registro.DX_Accion || "").startsWith("Fase 2") ? "2" : "1");

export const useLogs = (activeTab = "todosEventos") => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "desc" });
  const [sortMenuOpen, setSortMenuOpen] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    limit: 100,
  });
  const [modalMessage, setModalMessage] = useState({
    isOpen: false,
    message: "",
    type: "info",
  });
  const [dateValidationError, setDateValidationError] = useState("");
  const [showExportConfirm, setShowExportConfirm] = useState(false);

  const [filters, setFilters] = useState({
    fechaInicio: new Date().toLocaleDateString("en-CA"),
    fechaFin: new Date().toLocaleDateString("en-CA"),
    usuario: "",
    modulos: [],
    estado: "todos",
    fase: "todas",
    limit: 100,
  });

  const modulosObject = {
    "Ejecucion procesos": "Ejecucion procesos",
    Sincronización: "Sincronización",
    "Admin. Variables": "Administración de Variables",
    Administración: "Administración",
    "Admin. Catalogos": "Admin. Catalogos",
    Autenticación: "Autenticación",
    "Carga de datos": "Carga de datos",
    "Edición de datos": "Edición de datos",
  };

  const modulosArray = Object.entries(modulosObject).map(([key, value]) => ({
    id: key,
    descripcion: value,
  }));

  const getLogTypeFromState = (estado) => {
    if (estado === "0") return "errores";
    return "eventos";
  };

  const getColumnsForState = (estado) => {
    if (activeTab === "cargaEdicion") {
      return [
        { key: "SK_Evento", label: "ID", width: "w-16" },
        { key: "DD_Fecha", label: "Fecha", isDate: true, width: "w-40" },
        { key: "DX_Usuario", label: "Usuario", width: "w-32" },
        { key: "DX_Modulo", label: "Módulo", width: "w-32" },
        { key: "detalle.ubicacion", label: "Grupo · Tablero · Periodo", width: "w-[280px]" },
        { key: "detalle.accion", label: "Acción", width: "w-[420px]" },
        { key: "detalle.ref", label: "ID de carga / registro", width: "w-48" },
        { key: "detalle.ambiente", label: "Ambiente", width: "w-28" },
        { key: "error.DX_TipoError", label: "Tipo Error", width: "w-32" },
        { key: "error.DX_Descripcion", label: "Descripción", width: "w-[360px]" },
        { key: "DN_Estado", label: "Estado", width: "w-24" },
      ];
    }
    if (activeTab === "adminCatalogos") {
      return [
        { key: "SK_Evento", label: "ID", width: "w-20" },
        { key: "DX_Usuario", label: "Usuario", width: "w-32" },
        { key: "DX_IP", label: "IP", width: "w-32" },
        { key: "DD_Fecha", label: "Fecha", isDate: true, width: "w-40" },
        { key: "DX_Accion", label: "Acción", width: "w-[300px]" },
        { key: "error.DX_TipoError", label: "Tipo Error", width: "w-32" },
        { key: "error.DX_Descripcion", label: "Descripción", width: "w-[400px]" },
        { key: "DN_Estado", label: "Estado", width: "w-24" },
      ];
    }
    if (estado === "0") {
      return [
        { key: "SK_Error", label: "ID Error", width: "w-20" },
        { key: "KN_Evento", label: "ID Evento", width: "w-20" },
        { key: "evento.DX_Usuario", label: "Usuario", width: "w-32" },
        { key: "evento.DD_Fecha", label: "Fecha", isDate: true, width: "w-40" },
        { key: "evento.DX_Modulo", label: "Módulo", width: "w-32" },
        { key: "DX_TipoError", label: "Tipo Error", width: "w-32" },
        { key: "DX_Descripcion", label: "Descripción", width: "w-[400px]" },
      ];
    }
    return [
      { key: "SK_Evento", label: "ID", width: "w-20" },
      { key: "DX_Usuario", label: "Usuario", width: "w-32" },
      { key: "DX_IP", label: "IP", width: "w-32" },
      { key: "DD_Fecha", label: "Fecha", isDate: true, width: "w-40" },
      { key: "DX_Modulo", label: "Módulo", width: "w-32" },
      { key: "DX_Accion", label: "Acción", width: "w-[400px]" },
      { key: "DN_Estado", label: "Estado", width: "w-24" },
    ];
  };

  const currentColumns = getColumnsForState(filters.estado);

  const getDefaultSortKey = (columns) => {
    const dateColumn = columns.find((col) => col.key.includes("DD_Fecha"));
    return dateColumn?.key || columns[0]?.key || "";
  };

  const eventColumns = new Set([
    "SK_Evento",
    "DX_Usuario",
    "DX_IP",
    "DD_Fecha",
    "DX_Modulo",
    "DX_Accion",
    "DN_Estado",
  ]);

  const errorColumns = new Set([
    "SK_Error",
    "KN_Evento",
    "DX_TipoError",
    "DX_Descripcion",
  ]);

  const resolveOrderByForType = (key, tipo) => {
    if (!key) return null;
    if (key.startsWith("evento.")) {
      const col = key.replace("evento.", "");
      return eventColumns.has(col) ? col : null;
    }
    if (key.startsWith("error.")) {
      const col = key.replace("error.", "");
      return errorColumns.has(col) ? col : null;
    }
    if (eventColumns.has(key)) return key;
    if (tipo === "errores" && errorColumns.has(key)) return key;
    return null;
  };

  const validateDateRange = (fechaInicio, fechaFin) => {
    if (fechaInicio && fechaFin) {
      const startDate = new Date(fechaInicio);
      const endDate = new Date(fechaFin);
      if (startDate > endDate) {
        return "La fecha de inicio debe ser anterior o igual a la fecha fin";
      }
    }
    return "";
  };

  const fetchLogs = useCallback(
    async (page = 1) => {
      const dateError = validateDateRange(
        filters.fechaInicio,
        filters.fechaFin
      );
      if (dateError) {
        setDateValidationError(dateError);
        return;
      }

      setDateValidationError("");
      setLoading(true);

      try {
        // Lógica especial para la pestaña "Admin. Catalogos"
        // En useLogs.js - Función fetchLogs modificada para adminCatalogos

        if (activeTab === "adminCatalogos" || activeTab === "cargaEdicion") {
          const baseFilters = { ...filters, page, modulo: MODULOS_POR_PESTANA[activeTab] };
          delete baseFilters.modulos;
          delete baseFilters.fase;
          // En Carga y Edición se separan el grupo, el tablero, el periodo, el ID y el ambiente de cada acción.
          const prepararRegistros = (lista) => (activeTab === "cargaEdicion" ? lista.map(enriquecerEvento) : lista);

          if (filters.estado === "todos") {
            // Caso: Mostrar todos (exitosos y fallidos)
            const allEventsFilters = {
              ...baseFilters,
              tipo: "eventos",
              estado: "todos",
            };
            const errorFilters = {
              ...baseFilters,
              tipo: "errores",
              estado: "0",
            };

            const eventsOrderBy = resolveOrderByForType(
              sortConfig.key,
              "eventos"
            );
            const errorsOrderBy = resolveOrderByForType(
              sortConfig.key,
              "errores"
            );
            if (eventsOrderBy) {
              allEventsFilters.orderBy = eventsOrderBy;
            }
            if (errorsOrderBy) {
              errorFilters.orderBy = errorsOrderBy;
            }

            Object.keys(allEventsFilters).forEach(
              (key) =>
                (allEventsFilters[key] === "" ||
                  allEventsFilters[key] === undefined) &&
                delete allEventsFilters[key]
            );
            Object.keys(errorFilters).forEach(
              (key) =>
                (errorFilters[key] === "" || errorFilters[key] === undefined) &&
                delete errorFilters[key]
            );

            const [eventsResponse, errorsResponse] = await Promise.all([
              obtenerLogs(allEventsFilters),
              obtenerLogs(errorFilters),
            ]);

            const allEvents = eventsResponse.logs || [];
            const errors = errorsResponse.logs || [];

            const errorMap = new Map(
              errors.map((error) => [
                error.KN_Evento,
                {
                  DX_Descripcion: error.DX_Descripcion,
                  DX_TipoError: error.DX_TipoError,
                },
              ])
            );

            const mergedRecords = allEvents.map((event) => {
              if (errorMap.has(event.SK_Evento)) {
                const errorInfo = errorMap.get(event.SK_Evento);
                return {
                  ...event,
                  error: {
                    DX_Descripcion: errorInfo.DX_Descripcion,
                    DX_TipoError: errorInfo.DX_TipoError,
                  },
                };
              }
              return event;
            });

            setRecords(prepararRegistros(mergedRecords));
            setPagination((prev) => ({
              ...prev,
              page: eventsResponse.page,
              totalPages: eventsResponse.totalPages,
              total: eventsResponse.total,
            }));
          } else if (filters.estado === "1") {
            // Caso: Solo exitosos
            const successFilters = {
              ...baseFilters,
              tipo: "eventos",
              estado: "1",
            };
            const eventsOrderBy = resolveOrderByForType(
              sortConfig.key,
              "eventos"
            );
            if (eventsOrderBy) {
              successFilters.orderBy = eventsOrderBy;
              // Removido: ordenamiento será puramente local
            }
            Object.keys(successFilters).forEach(
              (key) =>
                (successFilters[key] === "" ||
                  successFilters[key] === undefined) &&
                delete successFilters[key]
            );

            const eventsResponse = await obtenerLogs(successFilters);
            const successEvents = eventsResponse.logs || [];

            setRecords(prepararRegistros(successEvents));
            setPagination((prev) => ({
              ...prev,
              page: eventsResponse.page,
              totalPages: eventsResponse.totalPages,
              total: eventsResponse.total,
            }));
          } else if (filters.estado === "0") {
            // Caso: Solo fallidos
            const errorFilters = {
              ...baseFilters,
              tipo: "errores",
              estado: "0",
            };
            const errorsOrderBy = resolveOrderByForType(
              sortConfig.key,
              "errores"
            );
            if (errorsOrderBy) {
              errorFilters.orderBy = errorsOrderBy;
              // Removido: ordenamiento será puramente local
            }
            Object.keys(errorFilters).forEach(
              (key) =>
                (errorFilters[key] === "" || errorFilters[key] === undefined) &&
                delete errorFilters[key]
            );

            const errorsResponse = await obtenerLogs(errorFilters);
            const errors = errorsResponse.logs || [];

            // Para errores, necesitamos mapear la estructura para que sea consistente
            const mappedErrors = errors.map((error) => ({
              SK_Evento: error.KN_Evento,
              DX_Usuario: error.evento?.DX_Usuario || "",
              DX_IP: error.evento?.DX_IP || "",
              DD_Fecha: error.evento?.DD_Fecha || "",
              DX_Accion: error.evento?.DX_Accion || "",
              DN_Estado: false,
              error: {
                DX_TipoError: error.DX_TipoError,
                DX_Descripcion: error.DX_Descripcion,
              },
            }));

            setRecords(prepararRegistros(mappedErrors));
            setPagination((prev) => ({
              ...prev,
              page: errorsResponse.page,
              totalPages: errorsResponse.totalPages,
              total: errorsResponse.total,
            }));
          }
        } else {
          // Lógica general para las demás pestañas (sin cambios)
          const logType = getLogTypeFromState(filters.estado);
          const apiFilters = {
            ...filters,
            tipo: logType,
            page,
            modulo:
              filters.modulos.length > 0
                ? filters.modulos.join(",")
                : undefined,
          };
          delete apiFilters.modulos;
          delete apiFilters.fase;

          const orderBy = resolveOrderByForType(sortConfig.key, logType);
          if (orderBy) {
            apiFilters.orderBy = orderBy;
            // Removido: ordenamiento será puramente local con useMemo
          }

          Object.keys(apiFilters).forEach(
            (key) =>
              (apiFilters[key] === "" || apiFilters[key] === undefined) &&
              delete apiFilters[key]
          );

          const data = await obtenerLogs(apiFilters);
          setRecords(data.logs || []);
          setPagination((prev) => ({
            ...prev,
            page: data.page,
            totalPages: data.totalPages,
            total: data.total,
          }));
        }
      } catch (error) {
        setModalMessage({
          isOpen: true,
          message: `Error al consultar los logs: ${error.message}`,
          type: "error",
        });
        setRecords([]);
      } finally {
        setLoading(false);
      }
    },
    [filters, activeTab]
  );

  useEffect(() => {
    fetchLogs(1);
  }, [filters, activeTab]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    if (field === "fechaInicio" || field === "fechaFin") {
      const newFilters = { ...filters, [field]: value };
      const dateError = validateDateRange(
        newFilters.fechaInicio,
        newFilters.fechaFin
      );
      setDateValidationError(dateError);
    }
    if (field === "estado") {
      setRecords([]);
      setPagination({ page: 1, totalPages: 1, total: 0, limit: filters.limit });
      setDateValidationError("");
    }
    if (field === "limit") {
      setFilters((prev) => ({ ...prev, limit: value }));
      return;
    }
  };

  const handleExportConfirm = async () => {
    const dateError = validateDateRange(filters.fechaInicio, filters.fechaFin);
    if (dateError) {
      setDateValidationError(dateError);
      setShowExportConfirm(false);
      return;
    }

    setExporting(true);
    setShowExportConfirm(false);

    try {
      const logType = getLogTypeFromState(filters.estado);

      const exportFilters = { ...filters, tipo: logType };

      delete exportFilters.fase;
      if (MODULOS_POR_PESTANA[activeTab]) {
        exportFilters.modulo = MODULOS_POR_PESTANA[activeTab];
      } else {
        exportFilters.modulo =
          filters.modulos.length > 0 ? filters.modulos.join(",") : undefined;
      }
      delete exportFilters.modulos;

      Object.keys(exportFilters).forEach((key) => {
        if (exportFilters[key] === "" || exportFilters[key] === undefined) {
          delete exportFilters[key];
        }
      });

      await exportarLogs(exportFilters);

      setModalMessage({
        isOpen: true,
        message: "La descarga ha comenzado exitosamente.",
        type: "success",
      });
    } catch (error) {
      setModalMessage({
        isOpen: true,
        message: `Error al exportar: ${error.message}`,
        type: "error",
      });
    } finally {
      setExporting(false);
    }
  };

  const handleExport = () => {
    setShowExportConfirm(true);
  };

  const handleClearFilters = () => {
    setFilters({
      fechaInicio: "",
      fechaFin: "",
      usuario: "",
      modulos: [],
      estado: "todos",
      fase: "todas",
      limit: 100,
    });
    setDateValidationError("");
  };

  const getNestedValue = (obj, path) => {
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  useEffect(() => {
    const defaultKey = getDefaultSortKey(currentColumns);
    if (defaultKey) {
      setSortConfig({ key: defaultKey, direction: "desc" });
    }
  }, [activeTab, filters.estado]);

  const toggleSortMenu = (columnKey) => {
    setSortMenuOpen(sortMenuOpen === columnKey ? null : columnKey);
  };

  const handleSort = (columnKey, direction) => {
    if (!columnKey) return;
    setSortConfig({
      key: columnKey,
      direction: direction,
    });
    setSortMenuOpen(null);
  };

  // Filtro de fase en la pestaña de catálogos (se aplica sobre lo que ya llegó).
  const recordsFiltrados = useMemo(() => {
    if (activeTab !== "adminCatalogos" || filters.fase === "todas") return records;
    return records.filter((r) => faseDeEvento(r) === filters.fase);
  }, [records, activeTab, filters.fase]);

  const sortedRecords = useMemo(() => {
    if (!sortConfig.key) return recordsFiltrados;

    const columnMeta = currentColumns.find(
      (col) => col.key === sortConfig.key
    );

    const directionFactor = sortConfig.direction === "asc" ? 1 : -1;

    const normalizeValue = (value) => {
      if (value === null || value === undefined) return "";
      if (columnMeta?.isDate) {
        const date = new Date(value);
        return isNaN(date.getTime()) ? "" : date.getTime();
      }
      if (typeof value === "number") return value;
      return String(value).toLowerCase();
    };

    return [...recordsFiltrados].sort((a, b) => {
      const aVal = normalizeValue(getNestedValue(a, sortConfig.key));
      const bVal = normalizeValue(getNestedValue(b, sortConfig.key));

      if (aVal === bVal) return 0;
      if (aVal === "") return 1;
      if (bVal === "") return -1;

      if (typeof aVal === "number" && typeof bVal === "number") {
        return (aVal - bVal) * directionFactor;
      }

      return aVal > bVal ? directionFactor : -directionFactor;
    });
  }, [recordsFiltrados, sortConfig, currentColumns]);

  const closeModal = () => {
    setModalMessage({ isOpen: false, message: "", type: "info" });
  };

  const closeExportConfirm = () => {
    setShowExportConfirm(false);
  };

  return {
    records: sortedRecords,
    loading,
    exporting,
    pagination: recordsFiltrados === records ? pagination : { ...pagination, total: recordsFiltrados.length, totalPages: 1, page: 1 },
    modalMessage,
    dateValidationError,
    showExportConfirm,
    filters,
    modulosArray,
    modulosObject,
    currentColumns,
    sortConfig,
    sortMenuOpen,
    formatDate,
    fetchLogs,
    handleFilterChange,
    handleExport,
    handleExportConfirm,
    handleClearFilters,
    getNestedValue,
    handleSort,
    toggleSortMenu,
    closeModal,
    closeExportConfirm,
  };
};
