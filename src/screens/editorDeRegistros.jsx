import '../css/editorDeRegistros.css';
import '../css/generalModulos.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import fondo2 from '/fondo2.jpg';
import React, { useState } from 'react';
import { fetchRecords, editRecord } from '../api/editHistoricos';
import BaseModal from '../components/modalForm';
import ModalMessage from '../components/modalMessage';

const EditorDeRegistros = () => {
    const [selectedTable, setSelectedTable] = useState('');
    const [filters, setFilters] = useState({
        id: '',
        fecha: '',
    });
    
    const [records, setRecords] = useState([]);
    const [columns, setColumns] = useState([]);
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
                <main className="main-content" style={{ position: 'relative', zIndex: 2, backgroundColor: 'transparent' }}>
                    <div className="select-container">
                        <h1>Editor de Registros</h1>
                        <label htmlFor="table-select">Selecciona la tabla a editar:</label>
                        <select
                            value={selectedTable}
                            onChange={(e) => setSelectedTable(e.target.value)}
                            className="table-select"
                        >
                            <option value="" disabled>--Seleccione una opción--</option>
                            {tables.map(table => (
                                <option key={table} value={table}>{table}</option>
                            ))}
                        </select>
                    </div>

                    {selectedTable && (
                        <div className="filters-container">
                            <input
                                type="number"
                                placeholder="ID"
                                value={filters.id}
                                onChange={e => setFilters({ ...filters, id: e.target.value })}
                                className="filter-input"
                            />
                            <input
                                type="date"
                                value={filters.fecha}
                                onChange={e => setFilters({ ...filters, fecha: e.target.value })}
                                className="filter-input"
                            />
                            <button className="search-button" onClick={handleSearch}>
                                Consultar
                            </button>
                        </div>
                    )}

                    <div className="table-container">
                        <table className="records-table">
                            <thead>
                                <tr>
                                    {columns.map(column => (
                                        <th key={column.name}>{column.name}</th>
                                    ))}
                                    {records.length > 0 && <th>Acciones</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {records.map(record => (
                                    <tr key={record.id}>
                                        {columns.map(column => (
                                            <td key={column.name}>
                                                {record[column.name]}
                                            </td>
                                        ))}
                                        <td>
                                            <button
                                                className="edit-button"
                                                onClick={() => handleEdit(record)}
                                            >
                                                Editar✏️
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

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
                </main>
            </div>
        </div>
    );
};

export default EditorDeRegistros;