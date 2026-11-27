import { motion } from "framer-motion";
import { FiActivity, FiSearch, FiDownload, FiChevronLeft, FiChevronRight, FiAlertTriangle, FiCheckCircle, FiX, FiUser, FiChevronsLeft, FiChevronsRight, FiList, FiChevronUp, FiChevronDown } from "react-icons/fi";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import ModalMessage from "../components/modalMessage";
import LoadingSpinner from "../components/loading";
import ModalProgress from "../components/modalProgress";
import CustomSelect from "../components/CustomSelect.jsx";
import MultiSelect from "../components/MultiSelect";
import { Card } from "../components/Card.jsx";
import { useLogs, LOGS_PESTANA_CARGA } from "../hooks/useLogs.jsx";
import { TabButton } from "../components/TabButton.jsx";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Database } from "lucide-react";

const RegistroLogs = () => {
    const [tab, setTab] = useState("todosEventos"); // tab por defecto
    const [menuAnchorRect, setMenuAnchorRect] = useState(null);
    const {
        records,
        loading,
        exporting,
        pagination,
        modalMessage,
        dateValidationError,
        showExportConfirm,
        filters,
        modulosObject,
        modulosArray,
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
        closeExportConfirm
    } = useLogs(tab);

    const handleSortMenuToggle = (colKey, event) => {
        const isOpening = sortMenuOpen !== colKey;
        if (isOpening && event?.currentTarget) {
            setMenuAnchorRect(event.currentTarget.getBoundingClientRect());
        } else {
            setMenuAnchorRect(null);
        }
        toggleSortMenu(colKey);
    };

    const closeSortMenu = () => {
        setMenuAnchorRect(null);
        toggleSortMenu(null);
    };

    const renderSortMenu = (colKey) => {
        if (sortMenuOpen !== colKey || !menuAnchorRect) return null;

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
                    onClick={() => handleSort(colKey, "asc")}
                    className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors ${
                        sortConfig.key === colKey && sortConfig.direction === "asc"
                            ? "bg-indigo-50 text-indigo-700"
                            : "hover:bg-gray-100 text-gray-700"
                    }`}
                >
                    <FiChevronUp className={`w-3 h-3 ${
                        sortConfig.key === colKey && sortConfig.direction === "asc"
                            ? "text-indigo-600"
                            : "text-gray-400"
                    }`} />
                    Ascendente
                </button>
                <button
                    type="button"
                    onClick={() => handleSort(colKey, "desc")}
                    className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 border-t border-gray-100 transition-colors ${
                        sortConfig.key === colKey && sortConfig.direction === "desc"
                            ? "bg-indigo-50 text-indigo-700"
                            : "hover:bg-gray-100 text-gray-700"
                    }`}
                >
                    <FiChevronDown className={`w-3 h-3 ${
                        sortConfig.key === colKey && sortConfig.direction === "desc"
                            ? "text-indigo-600"
                            : "text-gray-400"
                    }`} />
                    Descendente
                </button>
            </div>,
            document.body
        );
    };

    // Cerrar menú de ordenamiento al hacer clic afuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Si el click es en un botón del menú de ordenamiento, no cerrar
            if (event.target.closest('th button') || event.target.closest('th div')) {
                return;
            }
            if (sortMenuOpen) closeSortMenu();
        };

        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [sortMenuOpen, toggleSortMenu]);

    return (
        <div className="app-container">
            <Header />
            <div className="main-container">
                <Sidebar />
                <main className="main-content p-6">
                    <div className="w-full mx-auto space-y-6">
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
                                    Exportar a Excel
                                </button>
                            </div>
                        </div>

                        <div className="flex gap-2 mb-8">
                            <TabButton
                                active={tab === "todosEventos"}
                                onClick={() => setTab("todosEventos")}
                                icon={FiList}
                            >
                                Todos los Eventos
                            </TabButton>

                            <TabButton
                                active={tab === "adminCatalogos"}
                                onClick={() => setTab("adminCatalogos")}
                                icon={Database}
                            >
                                Admin. Catálogos
                            </TabButton>

                            {LOGS_PESTANA_CARGA && (
                                <TabButton
                                    active={tab === "cargaEdicion"}
                                    onClick={() => setTab("cargaEdicion")}
                                    icon={Database}
                                >
                                    Carga y Edición
                                </TabButton>
                            )}
                        </div>

                        {tab === "todosEventos" && (                          
                        <Card 
                            title="Búsqueda y Resultados" 
                            subtitle={`${pagination.total} registros encontrados - ${filters.estado === '0' ? 'Errores' : 'Eventos'}`} 
                            icon={FiActivity}
                        >
                            <div className="flex flex-wrap items-end gap-4 mb-6">
                                <div className="min-w-[180px] w-40">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Estado
                                    </label>
                                    <CustomSelect
                                        value={filters.estado}
                                        onChange={(e) => handleFilterChange('estado', e.target.value)}
                                        options={[
                                            { id: 'todos', descripcion: 'Todos' },
                                            { id: '1', descripcion: 'Exito' },
                                            { id: '0', descripcion: 'Error' }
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
                                        className={`w-full px-4 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm h-11 ${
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
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm h-11 ${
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
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm text-gray-700 h-11"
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
                                        className="w-full flex items-center gap-2 px-4 py-2.5 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-400 transition-colors duration-200 h-11"
                                    >
                                        <FiX className="w-3 h-4" />
                                        Limpiar filtros
                                    </button>
                                </div>
                            </div>

                            {dateValidationError && (
                                <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <FiAlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                                        <p className="text-sm text-red-700">{dateValidationError}</p>
                                    </div>
                                </div>
                            )}

                            <div className="relative overflow-visible border border-gray-200 rounded-lg">
                                <div className={`overflow-x-auto max-h-96 ${sortMenuOpen ? "overflow-y-visible" : "overflow-y-auto"}`}>
                                    <table className="w-full divide-y divide-gray-200" style={{tableLayout: 'auto', minWidth: 'max-content'}}>
                                        <thead className="bg-gray-50 sticky top-0">
                                            <tr>
                                                {currentColumns.map((col) => {
                                                    const isActive = sortConfig.key === col.key;
                                                    const direction = sortConfig.direction;
                                                    const isMenuOpen = sortMenuOpen === col.key;
                                                    return (
                                                        <th 
                                                            key={col.key} 
                                                            className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${col.width || ''} relative`}
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={(event) => handleSortMenuToggle(col.key, event)}
                                                                className="flex items-center gap-1 hover:text-gray-700"
                                                            >
                                                                <span>{col.label}</span>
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
                                                            {isMenuOpen && renderSortMenu(col.key)}
                                                        </th>
                                                    );
                                                })}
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
                                                            className={`px-6 py-4 text-sm text-gray-600 ${col.width || ''} ${col.key === 'DX_Accion' || col.key === 'error.DX_Descripcion' ? 'whitespace-normal' : 'whitespace-nowrap'}`}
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
                        )}
                        {(tab === "adminCatalogos" || tab === "cargaEdicion") && (
                            <Card
                                title={tab === "cargaEdicion" ? "Carga y Edición de datos" : "Administración de Catálogos"}
                                subtitle={`${pagination.total} registros encontrados`} 
                                icon={FiActivity}
                            >
                                <div className="flex flex-wrap items-end gap-4 mb-6">
                                    <div className="min-w-[180px] w-40">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Estado
                                        </label>
                                        <CustomSelect
                                            value={filters.estado}
                                            onChange={(e) => handleFilterChange('estado', e.target.value)}
                                            options={[
                                                { id: 'todos', descripcion: 'Todos' },
                                                { id: '1', descripcion: 'Exito' },
                                                { id: '0', descripcion: 'Error' }
                                            ]}
                                            placeholder="Seleccionar estado"
                                            icon={FiActivity}
                                        />
                                    </div>
                                    {tab === "adminCatalogos" && (
                                        <div className="min-w-[180px] w-40">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Fase
                                            </label>
                                            <CustomSelect
                                                value={filters.fase}
                                                onChange={(e) => handleFilterChange('fase', e.target.value)}
                                                options={[
                                                    { id: 'todas', descripcion: 'Todas' },
                                                    { id: '1', descripcion: 'Fase 1' },
                                                    { id: '2', descripcion: 'Fase 2' }
                                                ]}
                                                placeholder="Seleccionar fase"
                                                icon={FiActivity}
                                            />
                                        </div>
                                    )}
                                    <div className="min-w-[180px] w-40">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Fecha Inicio
                                        </label>
                                        <input
                                            type="date"
                                            value={filters.fechaInicio}
                                            onChange={(e) => handleFilterChange("fechaInicio", e.target.value)}
                                            className={`w-full px-4 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm h-11 ${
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
                                            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm h-11 ${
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
                                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm text-gray-700 h-11"
                                            />
                                        </div>
                                    </div>
                                    <div className="min-w-[180px]">
                                        <button
                                            onClick={handleClearFilters}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-400 transition-colors duration-200 h-11"
                                        >
                                            <FiX className="w-3 h-4" />
                                            Limpiar filtros
                                        </button>
                                    </div>
                                </div>

                                {dateValidationError && (
                                    <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <FiAlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                                            <p className="text-sm text-red-700">{dateValidationError}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="overflow-hidden border border-gray-200 rounded-lg">
                                    <div className={`overflow-x-auto max-h-96 ${sortMenuOpen ? "overflow-y-visible" : "overflow-y-auto"}`}>
                                        <table className="w-full divide-y divide-gray-200" style={{tableLayout: 'auto', minWidth: 'max-content'}}>
                                            <thead className="bg-gray-50 sticky top-0">
                                                <tr>
                                                    {currentColumns.map((col) => {
                                                        const isActive = sortConfig.key === col.key;
                                                        const direction = sortConfig.direction;
                                                        const isMenuOpen = sortMenuOpen === col.key;
                                                        return (
                                                            <th 
                                                                key={col.key} 
                                                                className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${col.width || ''} relative`}
                                                            >
                                                                <button
                                                                    type="button"
                                                                    onClick={(event) => handleSortMenuToggle(col.key, event)}
                                                                    className="flex items-center gap-1 hover:text-gray-700"
                                                                >
                                                                    <span>{col.label}</span>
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
                                                                {isMenuOpen && renderSortMenu(col.key)}
                                                            </th>
                                                        );
                                                    })}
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
                                                                className={`px-6 py-3 text-sm text-gray-600 ${col.width || ''} ${col.key === 'DX_Accion' || col.key === 'detalle.accion' || col.key === 'detalle.ubicacion' || col.key === 'error.DX_Descripcion' ? 'whitespace-normal' : 'whitespace-nowrap'}`}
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
                                                                ) : col.key === 'DX_Accion' ? (
                                                                    // Para la columna Acción, permitir salto de línea
                                                                    <span className={`whitespace-normal wrap-break-words text-sm text-gray-600 ${col.width || ''}`}>
                                                                        {String(getNestedValue(record, col.key) || '')}
                                                                    </span>
                                                                ) : col.key === 'error.DX_Descripcion' ? (
                                                                    // Para la columna Descripción, permitir salto de línea
                                                                    <span className={`whitespace-normal wrap-break-words text-sm text-gray-600 ${col.width || ''}`}>
                                                                        {String(getNestedValue(record, col.key) || '')}
                                                                    </span>
                                                                ) : col.key === 'error.DX_Descripcion' ? (
                                                                    // Para la columna Descripción, permitir salto de línea
                                                                    <span className={`whitespace-normal wrap-break-words text-sm text-gray-600 ${col.width || ''}`}>
                                                                        {String(getNestedValue(record, col.key) || 'Exitoso')}
                                                                    </span>
                                                                ) : (
                                                                    String(getNestedValue(record, col.key) || '')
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
                                                className="flex items-center gap-1 px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-10"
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
                        )}
                        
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
                type="info"
            />

            <ModalProgress 
                title="Exportando datos..."
                isOpen={exporting}
            />
        </div>
    );
};

export default RegistroLogs;
