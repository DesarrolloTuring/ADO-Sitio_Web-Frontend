import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    FiEdit3, 
    FiSearch, 
    FiTable, 
    FiFilter,
    FiSave,
    FiX
} from 'react-icons/fi';
import '../css/generalModulos.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import LoadingSpinner from '../components/loading';
import { fetchRecords, editRecord } from '../api/editHistoricos';
import BaseModal from '../components/modalForm';
import ModalMessage from '../components/modalMessage';

// Componente Card reutilizable
const Card = ({ children, className = "", icon: Icon, title, subtitle }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`}>
        {(title || Icon) && (
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
                <div>
                    {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
                    {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
                </div>
            </div>
        )}
        {children}
    </div>
);

const EditorDeRegistros = () => {
    const [selectedTable, setSelectedTable] = useState('');
    const [filters, setFilters] = useState({
        id: '',
        fecha: '',
    });
    
    const [records, setRecords] = useState([]);
    const [columns, setColumns] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [isResultModalOpen, setIsResultModalOpen] = useState(false);
    const [resultMessage, setResultMessage] = useState('');
    const [editingRecord, setEditingRecord] = useState(null);
    const [editFormData, setEditFormData] = useState({});

    const tables = ['dbo.DetallesOrden', 'dbo.Ordenes'];

    const handleSearch = async () => {
        if (!selectedTable) return;
        try {
            setLoading(true);
            const response = await fetchRecords(selectedTable, filters);
            setRecords(response.records.map(record => ({
                ...record,
                id: record.DetalleID || record.OrdenID
            })));
            setColumns(response.columns);
        } catch (error) {
            console.error('Error al consultar registros:', error);
            setResultMessage('Error al consultar registros.');
            setIsResultModalOpen(true);
        } finally {
            setLoading(false);
        }
    };
    
    const handleEdit = (record) => {
        const formData = {};
        columns.forEach(column => {
            if (column.editable) {
                formData[column.name] = record[column.name] || '';
            }
        });
        
        setEditingRecord(record);
        setEditFormData(formData);
        setIsModalOpen(true);
    };

    const handleInputChange = (columnName, value) => {
        setEditFormData(prev => ({
            ...prev,
            [columnName]: value
        }));
    };

    const handleSaveClick = () => {
        setIsModalOpen(false);
        setIsConfirmModalOpen(true);
    };

    const handleConfirmSave = async () => {
        setIsConfirmModalOpen(false);
        
        try {
            const filteredFormData = Object.fromEntries(
                Object.entries(editFormData).filter(([key]) => key !== 'UpdatedAt' && key !== 'Subtotal')
            );
    
            const result = await editRecord(selectedTable, editingRecord.id, filteredFormData);
            setRecords(records.map(record =>
                record.id === editingRecord.id ? { ...record, ...result.data } : record
            ));
            
            setResultMessage('Registro actualizado exitosamente');
            setEditingRecord(null);
            setEditFormData({});
        } catch (error) {
            setResultMessage('Error al actualizar el registro.');
        }
        
        setIsResultModalOpen(true);
    };

    const handleCancelSave = () => {
        setIsConfirmModalOpen(false);
        setIsModalOpen(true);
    };

    const handleCloseResult = () => {
        setIsResultModalOpen(false);
    };

    const modalInputs = columns
        .filter(column => column.editable && column.name !== 'UpdatedAt')
        .map(column => ({
            placeholder: column.name,
            value: editFormData[column.name] || '',
            onChange: (e) => handleInputChange(column.name, e.target.value)
        }));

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
                                    Editor de Registros
                                </h1>
                                <p className="text-gray-600">
                                    Edita registros de las tablas históricas
                                </p>
                            </div>
                        </div>

                        {/* Data Management Card */}
                        <Card
                            title={`Editor de Registros${selectedTable ? `: ${selectedTable}` : ''}`}
                            subtitle="Selecciona la tabla, aplica filtros y edita los registros históricos"
                            icon={FiTable}
                        >
                            {loading ? (
                                <div className="flex justify-center py-12">
                                    <LoadingSpinner />
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Filtros principales */}
                                    <div className="flex gap-4 mb-6 items-end">
                                        <div className="flex-1">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Tabla a editar
                                            </label>
                                            <div className="relative">
                                                <select
                                                    value={selectedTable}
                                                    onChange={(e) => setSelectedTable(e.target.value)}
                                                    className="w-full px-4 py-3 pl-10 pr-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer"
                                                >
                                                    <option value="" disabled>--Seleccione una opción--</option>
                                                    {tables.map(table => (
                                                        <option key={table} value={table}>{table}</option>
                                                    ))}
                                                </select>
                                                <FiTable className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                            </div>
                                        </div>

                                        {selectedTable && (
                                            <>
                                                <div className="flex-1">
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        ID
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            placeholder="Ingrese ID"
                                                            value={filters.id}
                                                            onChange={e => setFilters({ ...filters, id: e.target.value })}
                                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                                                        />
                                                        <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    </div>
                                                </div>

                                                <div className="flex-1">
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Fecha
                                                    </label>
                                                    <input
                                                        type="date"
                                                        value={filters.fecha}
                                                        onChange={e => setFilters({ ...filters, fecha: e.target.value })}
                                                        className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                                                    />
                                                </div>

                                                <div className="flex-shrink-0">
                                                    <button
                                                        onClick={handleSearch}
                                                        disabled={loading}
                                                        className="px-4 py-3 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <FiSearch className="w-4 h-4 inline mr-2" />
                                                        {loading ? 'Consultando...' : 'Consultar'}
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* Table */}
                                    <div className="overflow-hidden border border-gray-200 rounded-lg">
                                        <div className="overflow-x-auto max-h-96">
                                            <table className="w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50 sticky top-0">
                                                    <tr>
                                                        {columns.map(column => (
                                                            <th key={column.name} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                {column.name}
                                                            </th>
                                                        ))}
                                                        {records.length > 0 && (
                                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                Acciones
                                                            </th>
                                                        )}
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {loading ? (
                                                        <tr>
                                                            <td colSpan={columns.length + 1} className="px-6 py-8 text-center">
                                                                <div className="flex items-center justify-center">
                                                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                                                                    <span className="ml-2 text-gray-500">Cargando...</span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : !selectedTable ? (
                                                        <tr>
                                                            <td colSpan={columns.length + 1} className="px-6 py-8 text-center text-gray-500">
                                                                Seleccione una tabla para ver los registros
                                                            </td>
                                                        </tr>
                                                    ) : records.length === 0 ? (
                                                        <tr>
                                                            <td colSpan={columns.length + 1} className="px-6 py-8 text-center text-gray-500">
                                                                No se encontraron registros que coincidan con los filtros
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        records.map(record => (
                                                            <tr key={record.id} className="hover:bg-gray-50 transition-colors duration-200">
                                                                {columns.map(column => (
                                                                    <td key={column.name} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                                        {record[column.name]}
                                                                    </td>
                                                                ))}
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                                    <div className="flex items-center space-x-2">
                                                                        <button
                                                                            onClick={() => handleEdit(record)}
                                                                            className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-100 rounded-md transition-colors duration-200"
                                                                            title="Editar registro"
                                                                        >
                                                                            <FiEdit3 className="w-4 h-4" />
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Card>
                    </div>
                </main>
                </div>

                {/* Modales */}
                <BaseModal
                    id={editingRecord?.id || ''}
                    title="Editar Registro"
                    listInputs={modalInputs}
                    textBtn1="Guardar"
                    functionBtn1={handleSaveClick}
                    isOpen={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false);
                        setEditingRecord(null);
                        setEditFormData({});
                    }}
                />
                
                <ModalMessage 
                    message="¿Desea guardar los cambios en la base de datos?"
                    textBtn1="Continuar"
                    textBtn2="Cancelar"
                    btn1={handleConfirmSave}
                    btn2={handleCancelSave}
                    isOpen={isConfirmModalOpen}
                    onClose={() => setIsConfirmModalOpen(false)}
                />
                
                <ModalMessage 
                    message={resultMessage}
                    textBtn1="Aceptar"
                    btn1={handleCloseResult}
                    isOpen={isResultModalOpen}
                    onClose={handleCloseResult}
                />
        </div>
    );
};

export default EditorDeRegistros;