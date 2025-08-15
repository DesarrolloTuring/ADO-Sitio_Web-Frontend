import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiActivity,
  FiSearch,
  FiCalendar,
  FiFilter,
  FiDownload,
  FiRefreshCw,
} from "react-icons/fi";
import "../css/registroLogs.css";
import "../css/generalModulos.css";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import fondo2 from '/fondo2.jpg';
import ModalMessage from "../components/modalMessage";
// import { obtenerLogs, exportarLogs } from '../api/logs';

const RegistroLogs = () => {
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    fechaInicio: "",
    fechaFin: "",
    usuario: "",
    accion: "",
    modulo: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  const columns = [
    { name: "id", label: "ID" },
    { name: "fecha", label: "Fecha" },
    { name: "usuario", label: "Usuario" },
    { name: "accion", label: "Acción" },
    { name: "modulo", label: "Módulo" },
    { name: "descripcion", label: "Descripción" },
    { name: "ip", label: "IP" },
  ];

  // Card component
  const Card = ({ children, className = "", icon: Icon, title, subtitle }) => (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`}
      style={{ position: 'relative', zIndex: 3 }}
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

  useEffect(() => {
    // Simular datos de logs
    const mockLogs = [
      {
        id: 1,
        fecha: "2024-01-15 10:30:25",
        usuario: "admin@ado.com",
        accion: "Login",
        modulo: "Autenticación",
        descripcion: "Usuario inició sesión exitosamente",
        ip: "192.168.1.100",
      },
      {
        id: 2,
        fecha: "2024-01-15 11:15:42",
        usuario: "usuario1@ado.com",
        accion: "Consulta",
        modulo: "Sincronización",
        descripcion: "Consultó lista de tablas disponibles",
        ip: "192.168.1.101",
      },
      {
        id: 3,
        fecha: "2024-01-15 14:22:18",
        usuario: "admin@ado.com",
        accion: "Actualización",
        modulo: "Permisos",
        descripcion: "Modificó permisos del grupo ADMIN",
        ip: "192.168.1.100",
      },
      {
        id: 4,
        fecha: "2024-01-15 16:45:33",
        usuario: "usuario2@ado.com",
        accion: "Ejecución",
        modulo: "Procesos",
        descripcion: "Ejecutó proceso de extracción ID: 15",
        ip: "192.168.1.102",
      },
      {
        id: 5,
        fecha: "2024-01-15 17:10:55",
        usuario: "usuario1@ado.com",
        accion: "Error",
        modulo: "Sincronización",
        descripcion: "Error en sincronización: Timeout de conexión",
        ip: "192.168.1.101",
      },
    ];
    setRecords(mockLogs);
    setFilteredRecords(mockLogs);
  }, []);

  useEffect(() => {
    let filtered = records.filter((record) => {
      const matchesSearch = Object.values(record).some((value) =>
        value.toString().toLowerCase().includes(searchTerm.toLowerCase())
      );

      const matchesFilters =
        (!filters.usuario ||
          record.usuario
            .toLowerCase()
            .includes(filters.usuario.toLowerCase())) &&
        (!filters.accion ||
          record.accion.toLowerCase().includes(filters.accion.toLowerCase())) &&
        (!filters.modulo ||
          record.modulo.toLowerCase().includes(filters.modulo.toLowerCase()));

      return matchesSearch && matchesFilters;
    });

    setFilteredRecords(filtered);
  }, [searchTerm, filters, records]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleConsultar = () => {
    setLoading(true);
    // Simular consulta
    setTimeout(() => {
      setLoading(false);
      setModalMessage(`Se encontraron ${filteredRecords.length} registros`);
    }, 1000);
  };

  const handleExport = () => {
    setModalMessage("Funcionalidad de exportación en desarrollo");
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setModalMessage("Datos actualizados correctamente");
    }, 1000);
  };

  const getAccionColor = (accion) => {
    switch (accion.toLowerCase()) {
      case "login":
        return "bg-green-100 text-green-800";
      case "consulta":
        return "bg-blue-100 text-blue-800";
      case "actualización":
        return "bg-yellow-100 text-yellow-800";
      case "ejecución":
        return "bg-purple-100 text-purple-800";
      case "error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="app-container">
      <Header />
      <div className="main-container" style={{ position: 'relative' }}>
        <Sidebar />
        <img 
          src={fondo2} 
          alt="" 
          style={{
            opacity: 0.2,
            objectFit: 'cover',
            objectPosition: 'center center',
            zIndex: 1,
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%'
          }}
        />
        <main className="main-content p-6" style={{ position: 'relative', zIndex: 2, backgroundColor: 'transparent' }}>
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Registro de Logs
                </h1>
                <p className="text-gray-600">
                  Consulte y monitoree las actividades del sistema
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200"
                >
                  <FiRefreshCw
                    className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                  />
                  Actualizar
                </button>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200"
                >
                  <FiDownload className="w-4 h-4" />
                  Exportar
                </button>
              </div>
            </div>

            {/* Filters Card */}
            <Card
              title="Filtros de Búsqueda"
              subtitle="Configure los parámetros de consulta"
              icon={FiFilter}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha Inicio
                  </label>
                  <div className="relative">
                    <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={filters.fechaInicio}
                      onChange={(e) =>
                        handleFilterChange("fechaInicio", e.target.value)
                      }
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha Fin
                  </label>
                  <div className="relative">
                    <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={filters.fechaFin}
                      onChange={(e) =>
                        handleFilterChange("fechaFin", e.target.value)
                      }
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Usuario
                  </label>
                  <input
                    type="text"
                    value={filters.usuario}
                    onChange={(e) =>
                      handleFilterChange("usuario", e.target.value)
                    }
                    placeholder="Filtrar por usuario"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Acción
                  </label>
                  <select
                    value={filters.accion}
                    onChange={(e) =>
                      handleFilterChange("accion", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                  >
                    <option value="">Todas las acciones</option>
                    <option value="Login">Login</option>
                    <option value="Consulta">Consulta</option>
                    <option value="Actualización">Actualización</option>
                    <option value="Ejecución">Ejecución</option>
                    <option value="Error">Error</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Módulo
                  </label>
                  <select
                    value={filters.modulo}
                    onChange={(e) =>
                      handleFilterChange("modulo", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                  >
                    <option value="">Todos los módulos</option>
                    <option value="Autenticación">Autenticación</option>
                    <option value="Sincronización">Sincronización</option>
                    <option value="Permisos">Permisos</option>
                    <option value="Procesos">Procesos</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={handleConsultar}
                    disabled={loading}
                    className="w-full px-4 py-2 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200 disabled:opacity-50"
                  >
                    {loading ? "Consultando..." : "Consultar"}
                  </button>
                </div>
              </div>
            </Card>

            {/* Results Card */}
            <Card
              title="Resultados"
              subtitle={`${filteredRecords.length} registros encontrados`}
              icon={FiActivity}
            >
              {/* Search */}
              <div className="mb-6">
                <div className="relative max-w-md">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar en resultados..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                  />
                </div>
              </div>

              {/* Table */}
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        {columns.map((column) => (
                          <th
                            key={column.name}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {column.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredRecords.map((record, index) => (
                        <motion.tr
                          key={record.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-gray-50 transition-colors duration-200"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {record.fecha}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {record.usuario}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getAccionColor(
                                record.accion
                              )}`}
                            >
                              {record.accion}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {record.modulo}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                            <span title={record.descripcion}>
                              {record.descripcion}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {record.ip}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {filteredRecords.length === 0 && (
                <div className="text-center py-12">
                  <FiActivity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No se encontraron registros
                  </h3>
                  <p className="text-gray-500">
                    Intente ajustar los filtros de búsqueda
                  </p>
                </div>
              )}
            </Card>

            {/* Modal de mensaje */}
            <ModalMessage
              isOpen={!!modalMessage}
              onClose={() => setModalMessage("")}
              message={modalMessage}
              textBtn1="Aceptar"
              btn1={() => setModalMessage("")}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default RegistroLogs;
