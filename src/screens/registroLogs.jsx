import React, { useState } from 'react';
import '../css/generalModulos.css';
import '../css/registroLogs.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";

const RegistroLogs = () => {
    const [filters, setFilters] = useState({
        id: '',
        usuario: '',
        fecha: ''
    });

    const columns = [
        { name: 'ID' },
        { name: '*nombre*' },
        { name: '*nombre*' },
        { name: '*nombre*' },
        { name: '*nombre*' },
        { name: '*nombre*' }
    ];

    const records = [];

    const handleSearch = () => {
        // Implement search logic
    };

    return (
        <div className="app-container">
            <Header />
            <div className="main-container">
                <Sidebar />
                <main className="main-content">
                    <h1 className="logs-title">Registro de logs</h1>
                    
                    <div className="filters-section">
                        <input
                            type="text"
                            placeholder="ID"
                            value={filters.id}
                            onChange={e => setFilters({ ...filters, id: e.target.value })}
                            className="filter-input"
                        />
                        <input
                            type="text"
                            placeholder="Usuario"
                            value={filters.usuario}
                            onChange={e => setFilters({ ...filters, usuario: e.target.value })}
                            className="filter-input"
                        />
                        <input
                                type="date"
                                value={filters.fecha}
                                onChange={e => setFilters({ ...filters, fecha: e.target.value })}
                                className="filter-input"
                            />
                        <button className="filter-button" onClick={handleSearch}>
                            Filtrar
                        </button>
                    </div>

                    <div className="table-wrapper">
                        <table className="logs-table">
                            <thead>
                                <tr>
                                    {columns.map((column, index) => (
                                        <th key={index}>{column.name}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {records.map((record, index) => (
                                    <tr key={index}>
                                        {columns.map((column, colIndex) => (
                                            <td key={colIndex}>{record[column.name]}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default RegistroLogs;