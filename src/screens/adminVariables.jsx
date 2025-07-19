import '../css/adminVariables.css';
import '../css/generalModulos.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { useState, useEffect, useRef } from 'react';
import imgEdit from '../assets/images/editar.png';
import imgDelete from '../assets/images/eliminar.png';
import imgAdd from '../assets/images/add.png';
import LoadingSpinner from '../components/loading';
import { obtenerVariables, agregarVariable, actualizarVariables, eliminarVariable } from '../api/adminVariables';
import ModalMessage from '../components/modalMessage';
import { useVariables } from '../hooks/contextVariables';
import { useAuth } from '../context/AuthContext';

const AdminVariables = () => {
    const [variables, setVariables] = useState([]);
    const [originalVariables, setOriginalVariables] = useState([]);
    const [loading, setLoading] = useState(false);
    const [disabled, setDisabled] = useState(false);
    const tooltipRef = useRef(null);
    const [openModalMessage, setOpenModalMessage] = useState(false);
    const [openModalMessageUpdate, setOpenModalMessageUpdate] = useState(false);
    const [openModalMessageDelete, setOpenModalMessageDelete] = useState(false);
    const [openModalMessageAdd, setOpenModalMessageAdd] = useState(false);
    const [deleteVariable, setDeleteVariable] = useState('');
    const [editableFields, setEditableFields] = useState({});
    const [changedVariables, setChangedVariables] = useState([]);
    const {setListVariables } = useVariables();
    const { user } = useAuth();

    const inputRefs = useRef({});

    const [variable, setVariable] = useState({ Variable: '', Valor: '', visible: true }); // Agrega visible
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchVariables = async () => {
            try {
                setLoading(true);
                const response = await obtenerVariables();

                if (response.error) {
                    setMessage(response.error);
                    setOpenModalMessage(true);
                    return;
                }

                if (response && response.variables) {
                    const formattedVariables = response.variables.map(item => ({
                        Variable: item.Variable,
                        label: item.Variable,
                        value: item.Valor || '',
                        visible: item.IsVisibleUser ?? false // <-- Usa el valor recibido del backend
                    }));

                    setVariables(formattedVariables);
                    setOriginalVariables(JSON.parse(JSON.stringify(formattedVariables)));
                    setListVariables(formattedVariables);

                    // Inicializar todos los campos como no editables
                    const editableState = {};
                    formattedVariables.forEach(v => {
                        editableState[v.Variable] = false;
                    });
                    setEditableFields(editableState);
                }
            } catch (error) {
                console.error('Error al obtener las variables:', error);
                setMessage('Error desconocido al obtener las variables');
                setOpenModalMessage(true);
            } finally {
                setLoading(false);
            }
        };
         fetchVariables();
    }, []);


    // Detectar cambios en las variables (incluyendo visible)
    useEffect(() => {
        const detectChanges = () => {
            const changedVars = variables.filter(v => {
                const original = originalVariables.find(ov => ov.Variable === v.Variable);
                // Detecta cambios en value o visible
                return original && (original.value !== v.value || original.visible !== v.visible);
            });

            setChangedVariables(changedVars);
        };

        detectChanges();
    }, [variables, originalVariables]);

    const handleModalOpenAdd = () => {
        if (variable.Variable.trim() === '' || variable.Valor.trim() === '') {
            setMessage('Por favor, ingrese todos los campos');
            setOpenModalMessage(true);
            return;
        }
        setMessage(`Presiona <strong>Continuar</strong> si deseas agregar la variable <strong>${variable.Variable}</strong> con valor de <strong>${variable.Valor}</strong>`);
        setOpenModalMessageAdd(true);
    }

    const handleModalMessageClose = () => {
        setOpenModalMessage(false);
        setMessage('');
    };

    const handleModalCloseAdd = () => {
        setOpenModalMessageAdd(false);
    };

    const handleConfirmAdd = async () => {
        try {
            setDisabled(true);
            const response = await agregarVariable(variable);

            if (response.exist) {
                setMessage(`${response.exist}<br>La variable <strong>${variable.Variable}</strong> ya existe.`);
                setOpenModalMessage(true);
                setOpenModalMessageAdd(false);
                return;
            }

            if (response.error) {
                setMessage(response.error);
                setOpenModalMessage(true);
                setOpenModalMessageAdd(false);
                return;
            }

            const newVariable = {
                Variable: variable.Variable,
                label: variable.Variable,
                value: variable.Valor,
                visible: variable.visible // Agrega visible
            };

            setVariables(prev => [...prev, newVariable]);
            setOriginalVariables(prev => [...prev, newVariable]);
            setListVariables(prev => [...prev, newVariable]);

            setVariable({ Variable: '', Valor: '', visible: false }); // Reinicia visible
            setMessage(response.message || '¡Variable agregada correctamente!');

            setOpenModalMessage(true);
        } catch (error) {
            console.error('Error al agregar la variable:', error);
            setMessage('Hubo un error al agregar la variable, intentelo más tarde');
            setOpenModalMessage(true);
        } finally {
            setDisabled(false);
            setOpenModalMessageAdd(false);
        }
    };

    const handleOpenModalDelete = (data) => {
        setMessage(`Presiona <strong>Continuar</strong> si deseas eliminar la variable <strong>${data.Variable}</strong>`);
        setDeleteVariable(data.Variable);
        setOpenModalMessageDelete(true);
    };

    const handleModalCloseDelete = () => {
        setOpenModalMessageDelete(false);
        setDeleteVariable('');
    };

    const handleConfirmDelete = async () => {
        try {
            setDisabled(true);
            const response = await eliminarVariable(deleteVariable);

            if (response.error) {
                setMessage(response.error);
                setOpenModalMessage(true);
                setOpenModalMessageDelete(false);
                return;
            }

            setVariables(prev => prev.filter(v => v.Variable !== deleteVariable));
            setOriginalVariables(prev => prev.filter(v => v.Variable !== deleteVariable));
            setListVariables(prev => prev.filter(v => v.Variable !== deleteVariable));

            setMessage(response.mensaje || '¡Variable eliminada correctamente!');
            setOpenModalMessageDelete(false);
            setOpenModalMessage(true);
        } catch (error) {
            console.error('Error al eliminar la variable:', error);
            setMessage('Hubo un error al eliminar la variable');
            setOpenModalMessage(true);
        } finally {
            setDisabled(false);
            setDeleteVariable('');
        }
    };

    const handleEditVariable = (variableKey) => {
        // Habilitar edición para esta variable
        setEditableFields(prev => ({
            ...prev,
            [variableKey]: true
        }));

        // Asegurar que el focus se aplique después de la actualización del DOM
        setTimeout(() => {
            if (inputRefs.current[variableKey]) {
                inputRefs.current[variableKey].focus();
            }
        }, 0);
    };

    const handleOpenModalUpdate = () => {
        if (changedVariables.length === 0) return;



        if (changedVariables.length === 1) {


            setMessage(`Presiona <strong>Continuar</strong> si deseas actualizar la variable <strong>${changedVariables[0].Variable}</strong>`);
        }
        else {
            setMessage(`Se actualizaron <strong>${changedVariables.length}</strong> variables, presiona <strong>Continuar</strong> para guardar los cambios`);
        }
        setOpenModalMessageUpdate(true);
    };

    const handleModalCloseUpdate = () => {
        setOpenModalMessageUpdate(false);
    };

    const handleConfirmUpdate = async () => {
        try {
            setDisabled(true);

            // Preparar los datos para enviar al backend, incluyendo IsVisibleUser
            const variablesToUpdate = changedVariables.map(v => ({
                Variable: v.Variable,
                Valor: v.value,
                IsVisibleUser: v.visible // <-- Agrega este campo
            }));

            const response = await actualizarVariables({ variables: variablesToUpdate });

            if (response.error) {
                setMessage(response.error);
                setOpenModalMessage(true);
                setOpenModalMessageUpdate(false);
                return;
            }

            // Actualizar el estado original para reflejar los cambios guardados
            setOriginalVariables(JSON.parse(JSON.stringify(variables)));

            // Deshabilitar todos los campos de edición
            const resetEditableFields = {};
            variables.forEach(v => {
                resetEditableFields[v.Variable] = false;
            });
            setEditableFields(resetEditableFields);

            setMessage(response.mensaje || '¡Variables actualizadas correctamente!');
            setOpenModalMessageUpdate(false);
            setOpenModalMessage(true);
        } catch (error) {
            console.error('Error al actualizar las variables:', error);
            setMessage('Hubo un error al actualizar las variables');
            setOpenModalMessage(true);
        } finally {
            setDisabled(false);
        }
    };

    // Modifica handleChange para permitir editar visible
    const handleChange = (key, newValue, field = "value") => {
        setVariables(prev => prev.map(v =>
            v.Variable === key ? { ...v, [field]: newValue } : v
        ));
    };

    const checkIfTruncated = (element) => {
        return element ? element.offsetWidth < element.scrollWidth : false;
    };

    // Función para mostrar el tooltip
    const showTooltip = (e, text, key, fromClick = false) => {
        e.stopPropagation();
        const labelElement = e.currentTarget;
        const isTruncated = checkIfTruncated(labelElement);

        if (isTruncated || fromClick) {
            const rect = labelElement.getBoundingClientRect();

            // Si es un clic en el mismo elemento que ya tiene tooltip abierto por clic
            if (fromClick && tooltipInfo.visible && tooltipInfo.fromLabel === key && tooltipInfo.isClicked) {
                hideTooltip();
                return;
            }

            setTooltipInfo({
                visible: true,
                text: text,
                x: rect.left,
                y: rect.bottom + window.scrollY + 5,
                fromLabel: key,
                isClicked: fromClick // Establecer si está abierto por clic
            });
        }
    };

    const hideTooltip = () => {
        // Solo ocultar si no está abierto por clic
        if (!tooltipInfo.isClicked) {
            setTooltipInfo({ visible: false, text: '', x: 0, y: 0, fromLabel: null, isClicked: false });
        }
    };

    // Manejador de clic específico para iPad
    const handleTooltipClick = (e, text, key) => {
        showTooltip(e, text, key, true); // true indica que viene de un clic
    };

    // Estado para el tooltip con una prop isClicked para controlar si está abierto por clic
    const [tooltipInfo, setTooltipInfo] = useState({
        visible: false,
        text: '',
        x: 0,
        y: 0,
        fromLabel: null,
        isClicked: false // Nueva propiedad para controlar si está abierto por clic
    });

    // Efecto para cerrar el tooltip cuando se hace clic fuera
    useEffect(() => {
        const handleDocumentClick = (e) => {
            // Si el tooltip está abierto y el clic no fue en el tooltip ni en la etiqueta actual
            if (
                tooltipInfo.visible &&
                tooltipRef.current &&
                !tooltipRef.current.contains(e.target) &&
                (!e.target.hasAttribute('data-key') || e.target.getAttribute('data-key') !== tooltipInfo.fromLabel)
            ) {
                setTooltipInfo(prev => ({ ...prev, visible: false, isClicked: false }));
            }
        };

        document.addEventListener('click', handleDocumentClick);
        return () => {
            document.removeEventListener('click', handleDocumentClick);
        };
    }, [tooltipInfo]);

    const renderVariablesContent = () => {
        return (
            <div className="adminvariables__table-container">
                <table className="adminvariables__table">
                    <thead>
                        <tr>
                            <th>Variable</th>
                            <th>Valor</th>
                            {user?.permisos?.includes('Ver_Variables') && <th>Visible</th>}
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {variables.map(({ Variable, label, value, visible }) => (
                            <tr key={Variable}>
                                <td>
                                    <span
                                        className="adminvariables__variable-name"
                                        data-key={Variable}
                                        onMouseEnter={(e) => showTooltip(e, label, Variable)}
                                        onMouseLeave={hideTooltip}
                                        onClick={(e) => handleTooltipClick(e, label, Variable)}
                                    >
                                        {label}
                                    </span>
                                </td>
                                <td>
                                    <div className="adminvariables__value-container">
                                        <input
                                            type="text"
                                            value={value}
                                            onChange={(e) => handleChange(Variable, e.target.value)}
                                            className="adminvariables__input"
                                            style={{ color: editableFields[Variable] ? 'black' : '#6d6d6d' }}
                                            disabled={!editableFields[Variable]}
                                            ref={el => inputRefs.current[Variable] = el}
                                            onBlur={e => {
                                                if (
                                                    e.relatedTarget &&
                                                    (
                                                        (e.relatedTarget.classList && e.relatedTarget.classList.contains('custom-checkbox')) ||
                                                        (e.relatedTarget.classList && e.relatedTarget.classList.contains('checkbox-label'))
                                                    )
                                                ) {
                                                    return;
                                                }
                                                setEditableFields(prev => ({ ...prev, [Variable]: false }));
                                            }}
                                        />
                                    </div>
                                </td>
                                {user?.permisos?.includes('Ver_Variables') && (
                                    <td>
                                        <div className="adminvariables__checkbox-container">
                                            {editableFields[Variable] ? (
                                                <label className="adminvariables__checkbox-label">
                                                    <input
                                                        type="checkbox"
                                                        checked={!!visible}
                                                        onChange={e => handleChange(Variable, e.target.checked, "visible")}
                                                        className="custom-checkbox"
                                                        tabIndex={0}
                                                        onBlur={e => {
                                                            if (
                                                                e.relatedTarget &&
                                                                (
                                                                    inputRefs.current[Variable] === e.relatedTarget ||
                                                                    (e.relatedTarget.classList && e.relatedTarget.classList.contains('checkbox-label'))
                                                                )
                                                            ) {
                                                                return;
                                                            }
                                                            setEditableFields(prev => ({ ...prev, [Variable]: false }));
                                                        }}
                                                    />
                                                    Mostrar
                                                </label>
                                            ) : (
                                                <span className="adminvariables__visible-indicator">
                                                    {visible ? 'Sí' : 'No'}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                )}
                                <td>
                                    <div className="adminvariables__actions">
                                        {user?.permisos?.includes('Editar_Variables') && (
                                            <button
                                                className="adminvariables__action-btn"
                                                onClick={() => handleEditVariable(Variable)}
                                                title="Editar"
                                            >
                                                <img
                                                    src={imgEdit}
                                                    alt="Editar"
                                                    className="adminvariables__action-icon"
                                                />
                                            </button>
                                        )}
                                        {user?.permisos?.includes('Eliminar_Variables') && (
                                            <button
                                                onClick={() => handleOpenModalDelete({ Variable })}
                                                className="adminvariables__action-btn"
                                                title="Eliminar"
                                            >
                                                <img
                                                    src={imgDelete}
                                                    alt="Eliminar"
                                                    className="adminvariables__action-icon"
                                                />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const handleDiscardChanges = () => {
        setVariables(JSON.parse(JSON.stringify(originalVariables)));
        setChangedVariables([]);
        // Opcional: deshabilita edición
        const resetEditableFields = {};
        originalVariables.forEach(v => {
            resetEditableFields[v.Variable] = false;
        });
        setEditableFields(resetEditableFields);
    };

    return (
        <div className="app-container">
            <Header />
            <div className="main-container">
                <Sidebar />
                <main className="main-content">
                    <div className="content_base">
                        <div className="flex flex-col flex-1">
                            <h2 className="var-title">Listado de variables</h2>

                            {user?.permisos?.includes('Agregar_Variables') && (
                                <div className="mb-2">
                                    <h3 className="var-title">Agregar variable</h3>
                                    <div className="flex flex-wrap items-center gap-10 mt-2">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <label className="text-sm text-black font-bold w-14">Nombre</label>
                                            <input
                                                type="text"
                                                className="border rounded text-sm h-6 px-1 flex-1 min-w-0 max-w-[120px] bg-white"
                                                value={variable.Variable}
                                                onChange={(e) => setVariable({ ...variable, Variable: e.target.value })}
                                            />
                                        </div>
                                        <div className="flex items-center gap-3 min-w-0">
                                            <label className="text-sm text-black font-bold">Valor</label>
                                            <input
                                                type="text"
                                                className="border rounded text-sm h-6 px-1 flex-1 min-w-0 max-w-[120px] bg-white"
                                                value={variable.Valor}
                                                onChange={(e) => setVariable({ ...variable, Valor: e.target.value })}
                                            />
                                        </div>
                                        {/* Checkbox de visibilidad al agregar */}
                                        {user?.permisos?.includes('Ver_Variables') && (
                                            <label className="flex items-center text-sm font-bold cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={!!variable.visible}
                                                    onChange={e => setVariable({ ...variable, visible: e.target.checked })}
                                                    className="custom-checkbox cursor-pointer"
                                                />
                                                Mostrar
                                            </label>
                                        )}
                                        <button onClick={handleModalOpenAdd} className="bg-[#6d28d9] gap-2 text-white px-3 h-7 w-30 flex font-bold rounded text-sm hover:bg-[#5a21b4] flex items-center gap-1 cursor-pointer">
                                            <img className='w-5 h-5' src={imgAdd} alt="" />
                                            Agregar
                                        </button>
                                    </div>
                                </div>
                            )}

                            {loading ? (
                                <div className="flex justify-center items-center h-40">
                                    <LoadingSpinner />
                                </div>
                            ) : (
                                renderVariablesContent()
                            )}

                            {changedVariables.length > 0 && user?.permisos?.includes('Editar_Variables') &&(
                                <div className="flex gap-4 mt-10 justify-center">
                                    <button
                                        onClick={handleOpenModalUpdate}
                                        className="bg-[#6d28d9] text-white px-3 h-8 flex font-bold rounded text-sm hover:bg-[#5a21b4] w-40 flex items-center justify-center self-center cursor-pointer"
                                    >
                                        Guardar cambios
                                    </button>
                                    <button
                                        onClick={handleDiscardChanges}
                                        className="bg-[#ff4141] text-white px-3 h-8 flex font-bold rounded text-sm hover:bg-[#e63a3a] w-40 flex items-center justify-center self-center cursor-pointer"
                                    >
                                        Descartar cambios
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            {tooltipInfo.visible && (
                <div
                    ref={tooltipRef}
                    style={{
                        position: 'absolute',
                        left: `${tooltipInfo.x}px`,
                        top: `${tooltipInfo.y}px`,
                        background: 'rgba(79, 79, 79, 0.8)',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '14px',
                        zIndex: 1000,
                        pointerEvents: 'auto',
                    }}
                >
                    {tooltipInfo.text}
                </div>
            )}
            <ModalMessage
                isOpen={openModalMessageAdd}
                onClose={handleModalCloseAdd}
                message={message}
                textBtn1={disabled ? 'Agregando...' : 'Continuar'}
                textBtn2="Cancelar"
                btn1={handleConfirmAdd}
                btn2={handleModalCloseAdd}
                disable={disabled}
            />
            <ModalMessage
                isOpen={openModalMessageDelete}
                onClose={handleModalCloseDelete}
                message={message}
                textBtn1={disabled ? 'Eliminando...' : 'Continuar'}
                textBtn2="Cancelar"
                btn1={handleConfirmDelete}
                btn2={handleModalCloseDelete}
                disable={disabled}
            />
            <ModalMessage
                isOpen={openModalMessageUpdate}
                onClose={handleModalCloseUpdate}
                message={message}
                textBtn1={disabled ? 'Guardando...' : 'Continuar'}
                textBtn2="Cancelar"
                btn1={handleConfirmUpdate}
                btn2={handleModalCloseUpdate}
                disable={disabled}
            />
            <ModalMessage
                isOpen={openModalMessage}
                onClose={handleModalMessageClose}
                message={message}
                textBtn1="Aceptar"
                btn1={handleModalMessageClose}
            />
        </div>
    );
}

export default AdminVariables;