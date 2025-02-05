import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import imgReturn from '../assets/images/return.png';
import '../css/resultStoredProcedure.css';

const ResultStoredProcedure = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const data = location.state?.data;
    const [filters, setFilters] = useState({
        id: '',
        fecha: ''
    });

    const handleReturn = () => {
        navigate('/executeStoreProcedure');
    };
    const handleSearch = () => {
        // Implement search logic
    };

    const renderTableHeaders = () => {
        if (!data || data.length === 0) return null;
        return Object.keys(data[0]).map((header, index) => (
            <th key={index}>{header}</th>
        ));
    };

    const renderTableRows = () => {
        if (!data || data.length === 0) return null;
        return data.map((row, index) => (
            <tr key={index}>
                {Object.values(row).map((value, cellIndex) => (
                    <td key={cellIndex}>{value?.toString() ?? ''}</td>
                ))}
            </tr>
        ));
    };

    return (
        <main className="main-content">
            <div className="results-container">
                <div className="results-header">
                    <img src={imgReturn} alt="return" className="return-icon" onClick={handleReturn} />
                    <h1>Resultado del procedimiento</h1>
                    <div className="filters-section">
                        <input
                            type="text"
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
                        <button className="filter-button" onClick={handleSearch}>
                            Filtrar
                        </button>
                    </div>
                </div>
                <div className="results-table-container">
                    <table className="results-table">
                        <thead>
                            <tr>{renderTableHeaders()}</tr>
                        </thead>
                        <tbody>
                            {renderTableRows()}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    );
};

export default ResultStoredProcedure;