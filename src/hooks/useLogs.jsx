import { useState, useEffect, useCallback } from "react";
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

export const useLogs = (activeTab = "todosEventos") => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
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
    limit: 100,
  });

  const modulosObject = {
    "Ejecucion procesos": "Ejecucion procesos",
    Sincronización: "Sincronización",
    "Admin. Variables": "Administración de Variables",
    Administración: "Administración",
    "Admin. Catalogos": "Admin. Catalogos",
    Autenticación: "Autenticación",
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

        if (activeTab === "adminCatalogos") {
          const baseFilters = { ...filters, page, modulo: "Admin. Catalogos" };
          delete baseFilters.modulos;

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

            setRecords(mergedRecords);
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
            Object.keys(successFilters).forEach(
              (key) =>
                (successFilters[key] === "" ||
                  successFilters[key] === undefined) &&
                delete successFilters[key]
            );

            const eventsResponse = await obtenerLogs(successFilters);
            const successEvents = eventsResponse.logs || [];

            setRecords(successEvents);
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

            setRecords(mappedErrors);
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

      if (activeTab === "adminCatalogos") {
        exportFilters.modulo = "Admin. Catalogos";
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
      limit: 100,
    });
    setDateValidationError("");
  };

  const getNestedValue = (obj, path) => {
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const closeModal = () => {
    setModalMessage({ isOpen: false, message: "", type: "info" });
  };

  const closeExportConfirm = () => {
    setShowExportConfirm(false);
  };

  return {
    records,
    loading,
    exporting,
    pagination,
    modalMessage,
    dateValidationError,
    showExportConfirm,
    filters,
    modulosArray,
    modulosObject,
    currentColumns: getColumnsForState(filters.estado),
    formatDate,
    fetchLogs,
    handleFilterChange,
    handleExport,
    handleExportConfirm,
    handleClearFilters,
    getNestedValue,
    closeModal,
    closeExportConfirm,
  };
};
