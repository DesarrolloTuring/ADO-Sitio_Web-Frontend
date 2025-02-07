import "../css/executeStoredProcedure.css";
import '../css/generalModulos.css';
import '../css/modal.css';
import React, { useState, useCallback } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import imgProcedures from "../assets/images/storedProcedure.png";
import { obtenerProductosPorCategoria, obtenerTodosLosProductos, agregarCliente } from "../api/procedures";
import BaseModal from "../components/modalForm";
import ModalMessage from "../components/modalMessage";

const ExecuteStoredProcedure = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalMessageOpen, setIsModalMessageOpen] = useState(false);
    const [selectedProcedure, setSelectedProcedure] = useState(null);
    const [inputValues, setInputValues] = useState({});

    // Verificar si estamos en la ruta de resultados
    const isResultPage = location.pathname.includes('/result');

    const procedures = [
        {
            name: 'Productos por Categoría',
            parameters: [
                { name: 'categoriaId', placeholder: 'ID de la categoría' }
            ],
            function: obtenerProductosPorCategoria
        },
        {
            name: 'Todos los Productos',
            parameters: [],
            function: obtenerTodosLosProductos
        },
        {
            name: 'Agregar Cliente',
            parameters: [
                { name: 'Nombre', placeholder: 'Nombre del cliente' },
                { name: 'Email', placeholder: 'Email del cliente' },
                { name: 'Telefono', placeholder: 'Teléfono del cliente' },
                { name: 'Direccion', placeholder: 'Dirección del cliente' }
            ],
            function: agregarCliente
        }
    ];

    const resetState = useCallback(() => {
        setInputValues({});
        setSelectedProcedure(null);
        setIsModalOpen(false);
    }, []);

    const handleExecute = (procedureName) => {
        const procedureToExecute = procedures.find(proc => proc.name === procedureName);

        if (!procedureToExecute) {
            console.error('Procedimiento no encontrado');
            return;
        }

        setSelectedProcedure(procedureToExecute);
        setIsModalMessageOpen(true);
    };

    const handleInputChange = (paramName, value) => {
        setInputValues(prev => ({
            ...prev,
            [paramName]: value
        }));
    };

    const handleModalMessageContinue = async () => {
        if (!selectedProcedure) return;

        setIsModalMessageOpen(false);

        if (selectedProcedure.parameters.length > 0) {
            const initialValues = {};
            selectedProcedure.parameters.forEach(param => {
                initialValues[param.name] = '';
            });
            setInputValues(initialValues);
            setIsModalOpen(true);
        } else {
            try {
                const data = await selectedProcedure.function();
                navigate('result', { state: { data } });
                resetState();
            } catch (error) {
                console.error('Error ejecutando procedimiento:', error);
            }
        }
    };

    const executeProcedure = async () => {
        if (!selectedProcedure) return;

        try {
            let data;

            switch (selectedProcedure.name) {
                case 'Productos por Categoría':
                    data = await selectedProcedure.function(inputValues.categoriaId);
                    break;
                case 'Agregar Cliente':
                    data = await selectedProcedure.function(inputValues);
                    break;
                default:
                    throw new Error('Procedimiento desconocido');
            }

            navigate('result', { state: { data } });
            resetState();
        } catch (error) {
            console.error('Error ejecutando procedimiento:', error);
        }
    };

    const getInputsForModal = () => {
        if (!selectedProcedure) return [];

        return selectedProcedure.parameters.map(param => ({
            name: param.name,
            placeholder: param.placeholder,
            value: inputValues[param.name] || '',
            onChange: (e) => handleInputChange(param.name, e.target.value)
        }));
    };

    const handleCloseModal = () => {
        resetState();
    };

    return (
        <div className="app-container">
            <Header />
            <div className="main-container">
                <Sidebar />
                {isResultPage ? (
                    <Outlet />
                ) : (
                    <main className="main-content">
                        <div className="procedures-list">
                            <table className="procedures-table">
                                <thead>
                                    <tr>
                                        <th>Ejecutar procedimiento</th>
                                        <th>Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {procedures.map((procedure, index) => (
                                        <tr key={index}>
                                            <td>
                                                <div className="procedures-content">
                                                    <img src={imgProcedures} className="img-procedure" alt="stored procedure" />
                                                    <span>{procedure.name}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <button
                                                    className="procedures-button"
                                                    onClick={() => handleExecute(procedure.name)}
                                                >
                                                    Ejecutar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <ModalMessage
                            isOpen={isModalMessageOpen}
                            onClose={() => setIsModalMessageOpen(false)}
                            textBtn1="Continuar"
                            textBtn2="Cancelar"
                            btn1={handleModalMessageContinue}
                            message={`¿Deseas ejecutar el procedimiento "${selectedProcedure?.name}"?`}
                        />
                        <BaseModal
                            isOpen={isModalOpen}
                            onClose={handleCloseModal}
                            title="Se necesitan los siguientes parámetros para ejecutar el procedimiento"
                            listInputs={getInputsForModal()}
                            textBtn1="Ejecutar"
                            functionBtn1={executeProcedure}
                        />
                    </main>
                )}
            </div>
        </div>
    );
};

export default ExecuteStoredProcedure;