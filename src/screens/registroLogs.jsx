import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { FiActivity, FiSearch, FiFilter, FiDownload, FiChevronLeft, FiChevronRight, FiAlertTriangle, FiCheckCircle, FiX, FiUser, FiChevronsLeft, FiChevronsRight } from "react-icons/fi";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import ModalMessage from "../components/modalMessage";
import LoadingSpinner from "../components/loading";
import ModalProgress from "../components/modalProgress";
import { obtenerLogs, exportarLogs } from '../api/logs';
import CustomSelect from "../components/CustomSelect.jsx";
import MultiSelect from "../components/MultiSelect";

// Componente Card reutilizable
const Card = ({ children, className = "", icon: Icon, title, subtitle }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`}>
        {(title || Icon) && (
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
                {Icon && <Icon className="w-4 h-4 text-indigo-600" />}
                <div>
                    {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
                    {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
                </div>
            </div>
        )}
        {children}
    </div>
);

// --- FUNCIÓN PARA FORMATEAR LA FECHA ---
const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        
        // Verificar si la fecha es válida
        if (isNaN(date.getTime())) {
            return 'Fecha inválida';
        }
        
        // Crear fecha ajustando por la diferencia de zona horaria
        // para mantener la hora tal como viene de la base de datos
        const offsetMs = date.getTimezoneOffset() * 60 * 1000;
        const adjustedDate = new Date(date.getTime() + offsetMs);
        
        return adjustedDate.toLocaleString('es-MX', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
    } catch (error) {
        return error.message || 'N/A';
    }
};

const RegistroLogs = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
        limit: 100
    });
    const [modalMessage, setModalMessage] = useState({ 
        isOpen: false, 
        message: '', 
        type: 'info' 
    });
    const [dateValidationError, setDateValidationError] = useState('');
    const [showExportConfirm, setShowExportConfirm] = useState(false);

    const [filters, setFilters] = useState({
    fechaInicio: new Date().toLocaleDateString('en-CA'),
    fechaFin: new Date().toLocaleDateString('en-CA'),
        usuario: "",
        modulos: [], 
        estado: "todos",
        limit: 100
    });

    const modulosObject = {
        'Ejecucion procesos': 'Ejecucion procesos',
        'Sincronización': 'Sincronización', 
        'Admin. Variables': 'Administración de Variables',
        'Administración': 'Administración',
        'Admin. Catalogos': 'Admin. Catalogos',
        'Autenticación': 'Autenticación',
    };

    // Convertir a array para MultiSelect
    const modulosArray = Object.entries(modulosObject).map(([key, value]) => ({
        id: key,
        descripcion: value
    }));

    // Función para determinar el tipo de log basado en el estado
    const getLogTypeFromState = (estado) => {
        if (estado === '0') return 'errores';
        return 'eventos';
    };

    // Función para obtener las columnas basadas en el estado
    const getColumnsForState = (estado) => {
        if (estado === '0') {
            return [
                { key: "SK_Error", label: "ID Error" },
                { key: "KN_Evento", label: "ID Evento" },
                { key: "evento.DX_Usuario", label: "Usuario" },
                { key: "evento.DD_Fecha", label: "Fecha", isDate: true },
                { key: "evento.DX_Modulo", label: "Módulo" },
                { key: "DX_TipoError", label: "Tipo Error" },
                { key: "DX_Descripcion", label: "Descripción" },
            ];
        }
        return [
            { key: "SK_Evento", label: "ID" },
            { key: "DX_Usuario", label: "Usuario" },
            { key: "DX_IP", label: "IP" },
            { key: "DD_Fecha", label: "Fecha", isDate: true },
            { key: "DX_Modulo", label: "Módulo" },
            { key: "DX_Accion", label: "Acción" },
            { key: "DN_Estado", label: "Estado" },
        ];
    };

    // Obtener tipo de log y columnas actuales
    // const currentLogType = getLogTypeFromState(filters.estado);
    const currentColumns = getColumnsForState(filters.estado);

    const validateDateRange = (fechaInicio, fechaFin) => {
        if (fechaInicio && fechaFin) {
            const startDate = new Date(fechaInicio);
            const endDate = new Date(fechaFin);
            if (startDate.toDateString() === endDate.toDateString()) {
                startDate.setHours(0, 0, 0, 0);
                endDate.setHours(23, 59, 59, 999);
                return '';
            }
            if (startDate > endDate) {
                return "La fecha de inicio debe ser anterior o igual a la fecha fin";
            }
        }
        return '';
    };

    const fetchLogs = useCallback(async (page = 1) => {
        const dateError = validateDateRange(filters.fechaInicio, filters.fechaFin);
        if (dateError) {
            setDateValidationError(dateError);
            return;
        }
        
        setDateValidationError('');
        setLoading(true);
        
        try {
            const logType = getLogTypeFromState(filters.estado);
            
            const apiFilters = { 
                ...filters,
                modulo: filters.modulos.length > 0 ? filters.modulos.join(',') : undefined,
                tipo: logType, 
                page, 
                limit: filters.limit 
            };

            // Convert date strings to ISO format if they exist
            if (filters.fechaInicio) {
                apiFilters.fechaInicio = new Date(filters.fechaInicio).toISOString().split('T')[0];
            }
            if (filters.fechaFin) {
                apiFilters.fechaFin = new Date(filters.fechaFin).toISOString().split('T')[0];
            }

            if (filters.fechaInicio && filters.fechaFin && 
                new Date(filters.fechaInicio).toDateString() === new Date(filters.fechaFin).toDateString()) {
                // No need to adjust timestamps here; backend will handle the range
            }

            Object.keys(apiFilters).forEach(key => {
                if (apiFilters[key] === '' || apiFilters[key] === undefined || 
                    (Array.isArray(apiFilters[key]) && apiFilters[key].length === 0)) {
                    delete apiFilters[key];
                }
            });

            // console.log('Filtros enviados a la API:', apiFilters);
            const data = await obtenerLogs(apiFilters);
            setRecords(data.logs || []);
            setPagination(prev => ({
                ...prev,
                page: data.page,
                totalPages: data.totalPages,
                total: data.total,
            }));
        } catch (error) {
            // console.error('Error al obtener logs:', error);
            setModalMessage({
                isOpen: true,
                message: `Error al consultar los logs: ${error.message}`,
                type: 'error'
            });
            setRecords([]);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchLogs(1);
    }, [filters, fetchLogs]);

    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({ ...prev, [field]: value }));
        if (field === 'fechaInicio' || field === 'fechaFin') {
            const newFilters = { ...filters, [field]: value };
            const dateError = validateDateRange(newFilters.fechaInicio, newFilters.fechaFin);
            setDateValidationError(dateError);
        }
        if (field === 'estado') {
            setRecords([]);
            setPagination({ page: 1, totalPages: 1, total: 0, limit: filters.limit });
            setDateValidationError('');
        }
        if (field === 'limit') {
            setFilters(prev => ({ ...prev, limit: value }));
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
            
            const exportFilters = { 
                ...filters, 
                modulo: filters.modulos.length > 0 ? filters.modulos.join(',') : undefined,
                tipo: logType 
            };

            if (filters.fechaInicio && filters.fechaFin && 
                new Date(filters.fechaInicio).toDateString() === new Date(filters.fechaFin).toDateString()) {
                exportFilters.fechaInicio = new Date(filters.fechaInicio).setHours(0, 0, 0, 0);
                exportFilters.fechaFin = new Date(filters.fechaFin).setHours(23, 59, 59, 999);
            }

            Object.keys(exportFilters).forEach(key => {
                if (exportFilters[key] === '' || exportFilters[key] === undefined || 
                    (Array.isArray(exportFilters[key]) && exportFilters[key].length === 0)) {
                    delete exportFilters[key];
                }
            });

            // console.log('Filtros para exportar:', exportFilters);
            await exportarLogs(exportFilters);

            setModalMessage({
                isOpen: true,
                message: 'La descarga ha comenzado exitosamente.',
                type: 'success'
            });
        } catch (error) {
            setModalMessage({
                isOpen: true,
                message: `Error al exportar: ${error.message}`,
                type: 'error'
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
            fechaInicio: '',
            fechaFin: '',
            usuario: "",
            modulos: [],
            estado: "todos",
            limit: 100
        });
        setDateValidationError('');
    };

    const getNestedValue = (obj, path) => {
        return path.split('.').reduce((acc, part) => acc && acc[part], obj);
    };

    const closeModal = () => {
        setModalMessage({ isOpen: false, message: '', type: 'info' });
    };

    const closeExportConfirm = () => {
        setShowExportConfirm(false);
    };

    return (
        <div className="app-container">
            <Header />
            <div className="main-container">
                <Sidebar />
                <main className="main-content p-6">
                    <div className="max-w-7xl mx-auto space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">Registro de Logs</h1>
                                <p className="text-gray-600">Consulte y monitoree las actividades del sistema</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={handleExport} 
                                    disabled={exporting}
                                    className="flex items-center gap-2 px-4 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed h-10"
                                >
                                    <FiDownload className="w-4 h-4" />
                                    Exportar
                                </button>
                            </div>
                        </div>

                        <Card title="Filtros de Búsqueda" icon={FiFilter}>
                            <div className="flex flex-wrap items-end gap-4">
                                <div className="min-w-[180px] w-40">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Estado
                                    </label>
                                    <CustomSelect
                                        value={filters.estado}
                                        onChange={(e) => handleFilterChange('estado', e.target.value)}
                                        options={[
                                            { id: 'todos', descripcion: 'Todos' },
                                            { id: '1', descripcion: 'Exitoso' },
                                            { id: '0', descripcion: 'Fallido' }
                                        ]}
                                        placeholder="Seleccionar estado"
                                        icon={FiActivity}
                                    />
                                </div>

                                <div className="min-w-[180px] w-40">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Fecha Inicio
                                    </label>
                                    <input 
                                        type="date" 
                                        value={filters.fechaInicio} 
                                        onChange={(e) => handleFilterChange("fechaInicio", e.target.value)} 
                                        className={`w-full px-4 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm h-10 ${
                                            dateValidationError 
                                                ? 'border-red-300 focus:border-red-500' 
                                                : 'border-gray-300 focus:border-indigo-500'
                                        }`}
                                    />
                                </div>

                                <div className="min-w-[180px] w-40">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Fecha Fin
                                    </label>
                                    <input 
                                        type="date" 
                                        value={filters.fechaFin} 
                                        onChange={(e) => handleFilterChange("fechaFin", e.target.value)} 
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm h-10 ${
                                            dateValidationError 
                                                ? 'border-red-300 focus:border-red-500' 
                                                : 'border-gray-300 focus:border-indigo-500'
                                        }`}
                                    />
                                </div>

                                <div className="min-w-[180px] w-40">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Usuario
                                    </label>
                                    <div className="relative">
                                        <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input 
                                            type="text" 
                                            value={filters.usuario} 
                                            onChange={(e) => handleFilterChange("usuario", e.target.value)} 
                                            placeholder="Filtrar por usuario" 
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm text-gray-700 h-10"
                                        />
                                    </div>
                                </div>

                                <div className="min-w-[180px] w-40">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Módulos
                                    </label>
                                    <MultiSelect
                                        options={modulosArray}
                                        selectedValues={filters.modulos}
                                        onChange={(modulos) => handleFilterChange('modulos', modulos)}
                                        icon={FiActivity}
                                        disabled={loading || exporting}
                                    />
                                </div>

                                <div className="min-w-[180px]">
                                    <button
                                        onClick={handleClearFilters}
                                        className="w-full flex items-center gap-2 px-4 py-2.5 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-400 transition-colors duration-200 h-10"
                                    >
                                        <FiX className="w-3 h-4" />
                                        Limpiar filtros
                                    </button>
                                </div>
                            </div>

                            {dateValidationError && (
                                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <FiAlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                                        <p className="text-sm text-red-700">{dateValidationError}</p>
                                    </div>
                                </div>
                            )}
                        </Card>

                        <Card 
                            title="Resultados" 
                            subtitle={`${pagination.total} registros encontrados - ${filters.estado === '0' ? 'Errores' : 'Eventos'}`} 
                            icon={FiActivity}
                        >
                            <div className="overflow-hidden border border-gray-200 rounded-lg">
                                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                                    <table className="w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50 sticky top-0">
                                            <tr>
                                                {currentColumns.map((col) => (
                                                    <th 
                                                        key={col.key} 
                                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                    >
                                                        {col.label}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {!loading && records.map((record, index) => (
                                                <motion.tr 
                                                    key={index} 
                                                    initial={{ opacity: 0 }} 
                                                    animate={{ opacity: 1 }} 
                                                    transition={{ delay: index * 0.05 }} 
                                                    className="hover:bg-gray-50"
                                                >
                                                    {currentColumns.map(col => (
                                                        <td 
                                                            key={col.key} 
                                                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-600"
                                                        >
                                                            {col.isDate ? (
                                                                formatDate(getNestedValue(record, col.key))
                                                            ) : col.key === 'DN_Estado' ? (
                                                                getNestedValue(record, col.key) ? (
                                                                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                                        <FiCheckCircle className="w-3 h-3" />
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                                        <FiAlertTriangle className="w-3 h-3" />
                                                                    </span>
                                                                )
                                                            ) : col.key === 'DX_Modulo' || col.key === 'evento.DX_Modulo' ? (
                                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                                                    {modulosObject[getNestedValue(record, col.key)] || getNestedValue(record, col.key) || 'N/A'}
                                                                </span>
                                                            ) : (
                                                                String(getNestedValue(record, col.key) || 'N/A')
                                                            )}
                                                        </td>
                                                    ))}
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                
                                {loading && (
                                    <div className="py-10">
                                        <LoadingSpinner />
                                    </div>
                                )}
                                
                                {!loading && records.length === 0 && (
                                    <div className="text-center py-10">
                                        <FiSearch className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron registros</h3>
                                        <p className="text-gray-500">Intente ajustar los filtros de búsqueda.</p>
                                    </div>
                                )}
                            </div>
                            
                            {!loading && records.length > 0 && (
                                <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2">
                                            <label className="text-sm text-gray-600">Mostrar:</label>
                                            <CustomSelect
                                                value={filters.limit}
                                                onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
                                                options={[
                                                    { id: 50, descripcion: '50' },
                                                    { id: 100, descripcion: '100' },
                                                    { id: 200, descripcion: '200' }
                                                ]}
                                                icon={FiActivity}
                                                size="small"
                                            />
                                        </div>
                                        <span className="text-sm text-gray-600">
                                            Página {pagination.page} de {pagination.totalPages}
                                        </span>
                                        <span className="text-sm text-gray-500">
                                            ({pagination.total} registros en total)
                                        </span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => fetchLogs(1)} 
                                            disabled={pagination.page <= 1 || loading} 
                                            className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-10"
                                        >
                                            <FiChevronsLeft className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => fetchLogs(pagination.page - 1)} 
                                            disabled={pagination.page <= 1 || loading} 
                                            className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-10"
                                        >
                                            <FiChevronLeft className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => fetchLogs(pagination.page + 1)} 
                                            disabled={pagination.page >= pagination.totalPages || loading} 
                                            className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-10"
                                        >
                                            <FiChevronRight className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => fetchLogs(pagination.totalPages)} 
                                            disabled={pagination.page >= pagination.totalPages || loading} 
                                            className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-10"
                                        >
                                            <FiChevronsRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </Card>
                    </div>
                </main>
            </div>

            <ModalMessage 
                isOpen={modalMessage.isOpen} 
                onClose={closeModal} 
                message={modalMessage.message} 
                textBtn1="Aceptar" 
                btn1={closeModal}
                type={modalMessage.type}
            />

            <ModalMessage 
                isOpen={showExportConfirm} 
                onClose={closeExportConfirm}
                message="¿Está seguro de que desea exportar los logs a un archivo Excel?"
                textBtn1="Aceptar"
                btn1={handleExportConfirm}
                textBtn2="Cancelar"
                btn2={closeExportConfirm}
                type="warning"
            />

            <ModalProgress 
                title="Exportando datos..."
                isOpen={exporting}
            />
        </div>
    );
};

export default RegistroLogs;
