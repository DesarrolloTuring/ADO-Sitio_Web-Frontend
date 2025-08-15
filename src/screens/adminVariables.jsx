import '../css/adminVariables.css';
import '../css/generalModulos.css';
import React from 'react';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import fondo2 from '/fondo2.jpg';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LoadingSpinner from '../components/loading';
import { obtenerVariables, agregarVariable, actualizarVariables, eliminarVariable } from '../api/adminVariables';
import ModalMessage from '../components/modalMessage';
import { useVariables } from '../hooks/contextVariables';
import { useAuth } from '../context/AuthContext';
import { 
    FiSettings, 
    FiEdit3, 
    FiTrash2, 
    FiPlus,
    FiSave,
    FiX,
    FiEye,
    FiEyeOff,
    FiSearch
} from 'react-icons/fi';

// Mover el componente Card fuera del componente principal
const Card = ({ children, className = "", icon: Icon, title, subtitle }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`} style={{ position: 'relative', zIndex: 3 }}>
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

const AdminVariables = () => {
    const [variables, setVariables] = useState([]);
    const [originalVariables, setOriginalVariables] = useState([]);
    const [loading, setLoading] = useState(false);
    const [disabled, setDisabled] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Modales
    const [openModalMessage, setOpenModalMessage] = useState(false);
    const [openModalMessageUpdate, setOpenModalMessageUpdate] = useState(false);
    const [openModalMessageDelete, setOpenModalMessageDelete] = useState(false);
    const [openModalMessageAdd, setOpenModalMessageAdd] = useState(false);
    const [openModalEdit, setOpenModalEdit] = useState(false);
    
    // Estados para edición
    const [deleteVariable, setDeleteVariable] = useState('');
    const [editingVariable, setEditingVariable] = useState(null);
    const [editForm, setEditForm] = useState({ Variable: '', value: '', visible: false });
    
    const { setListVariables } = useVariables();
    const { user } = useAuth();

    const [variable, setVariable] = useState({ Variable: '', Valor: '', visible: true });
    const [message, setMessage] = useState('');

    // Usar useCallback para evitar re-renders innecesarios
    const handleSearchChange = useCallback((e) => {
        setSearchTerm(e.target.value);
    }, []);

    // Filtrado de variables - usar useMemo para optimizar
    const filteredVariables = React.useMemo(() => 
        variables.filter(v => 
            v.Variable?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            v.value?.toLowerCase().includes(searchTerm.toLowerCase())
        ), [variables, searchTerm]
    );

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
                        visible: item.IsVisibleUser ?? false
                    }));

                    setVariables(formattedVariables);
                    setOriginalVariables(JSON.parse(JSON.stringify(formattedVariables)));
                    setListVariables(formattedVariables);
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
    }, [setListVariables]);

    // Modal para agregar variable
    const handleModalOpenAdd = () => {
        if (variable.Variable.trim() === '' || variable.Valor.trim() === '') {
            setMessage('Por favor, ingrese todos los campos');
            setOpenModalMessage(true);
            return;
        }
        setMessage(`Presiona <strong>Continuar</strong> si deseas agregar la variable <strong>${variable.Variable}</strong> con valor de <strong>${variable.Valor}</strong>`);
        setOpenModalMessageAdd(true);
    }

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
                visible: variable.visible
            };

            setVariables(prev => [...prev, newVariable]);
            setOriginalVariables(prev => [...prev, newVariable]);
            setListVariables(prev => [...prev, newVariable]);

            setVariable({ Variable: '', Valor: '', visible: false });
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

    // Modal para editar variable
    const handleOpenEditModal = useCallback((variableData) => {
        setEditingVariable(variableData);
        setEditForm({
            Variable: variableData.Variable,
            value: variableData.value,
            visible: variableData.visible
        });
        setOpenModalEdit(true);
    }, []);

    const handleConfirmEdit = async () => {
        try {
            setDisabled(true);
            
            const variablesToUpdate = [{
                Variable: editForm.Variable,
                Valor: editForm.value,
                IsVisibleUser: editForm.visible
            }];

            const response = await actualizarVariables({ variables: variablesToUpdate });

            if (response.error) {
                setMessage(response.error);
                setOpenModalMessage(true);
                setOpenModalEdit(false);
                return;
            }

            setVariables(prev => prev.map(v => 
                v.Variable === editForm.Variable 
                    ? { ...v, value: editForm.value, visible: editForm.visible }
                    : v
            ));
            
            setOriginalVariables(prev => prev.map(v => 
                v.Variable === editForm.Variable 
                    ? { ...v, value: editForm.value, visible: editForm.visible }
                    : v
            ));

            setMessage(response.mensaje || '¡Variable actualizada correctamente!');
            setOpenModalEdit(false);
            setOpenModalMessage(true);
        } catch (error) {
            console.error('Error al actualizar la variable:', error);
            setMessage('Hubo un error al actualizar la variable');
            setOpenModalMessage(true);
        } finally {
            setDisabled(false);
        }
    };

    // Modal para eliminar variable
    const handleOpenModalDelete = useCallback((data) => {
        setMessage(`Presiona <strong>Continuar</strong> si deseas eliminar la variable <strong>${data.Variable}</strong>`);
        setDeleteVariable(data.Variable);
        setOpenModalMessageDelete(true);
    }, []);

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

    return (
        <div className="app-container bg-gray-50 min-h-screen">
            <Header />
            <div className="main-container flex" style={{ position: 'relative' }}>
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
                    <div className="max-w-7xl mx-auto">
                        {/* Header Section */}
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">Administrador de Variables</h1>
                            <p className="text-gray-600">Gestiona las variables de configuración del sistema</p>
                        </div>

                        {/* Main Content */}
                        <Card 
                            title="Variables del Sistema" 
                            subtitle="Configura y edita las variables disponibles"
                            icon={FiSettings}
                        >
                            {loading ? (
                                <div className="flex justify-center py-12">
                                    <LoadingSpinner />
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Search Bar and Add Button */}
                                    <div className="flex justify-between items-center gap-4">
                                        <div className="relative flex-1 max-w-md">
                                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                            <input
                                                type="text"
                                                placeholder="Buscar variables..."
                                                value={searchTerm}
                                                onChange={handleSearchChange}
                                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                                                autoComplete="off"
                                            />
                                        </div>
                                        {user?.permisos?.includes('Agregar_Variables') && (
                                            <button
                                                onClick={() => setOpenModalMessageAdd(true)}
                                                className="flex items-center gap-2 px-6 py-3 bg-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                                            >
                                                <FiPlus className="w-4 h-4" />
                                                Agregar Variable
                                            </button>
                                        )}
                                    </div>

                                    {/* Variables Table */}
                                    <div className="overflow-hidden border border-gray-200 rounded-lg">
                                        <div className="overflow-x-auto max-h-96">
                                            <table className="w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50 sticky top-0">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Variable
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Valor
                                                        </th>
                                                        {user?.permisos?.includes('Ver_Variables') && (
                                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                Visible
                                                            </th>
                                                        )}
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Acciones
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {filteredVariables.map((variable) => (
                                                        <motion.tr 
                                                            key={variable.Variable}
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            className="hover:bg-gray-50 transition-colors duration-200"
                                                        >
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm font-medium text-gray-900">
                                                                    {variable.Variable}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <div className="text-sm text-gray-900 max-w-xs truncate">
                                                                    {variable.value}
                                                                </div>
                                                            </td>
                                                            {user?.permisos?.includes('Ver_Variables') && (
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                        variable.visible 
                                                                            ? 'bg-green-100 text-green-800' 
                                                                            : 'bg-red-100 text-red-800'
                                                                    }`}>
                                                                        {variable.visible ? (
                                                                            <>
                                                                                <FiEye className="w-3 h-3 mr-1" />
                                                                                Visible
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <FiEyeOff className="w-3 h-3 mr-1" />
                                                                                Oculto
                                                                            </>
                                                                        )}
                                                                    </span>
                                                                </td>
                                                            )}
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                                <div className="flex items-center space-x-2">
                                                                    {user?.permisos?.includes('Editar_Variables') && (
                                                                        <button
                                                                            onClick={() => handleOpenEditModal(variable)}
                                                                            className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-100 rounded-md transition-colors duration-200"
                                                                            title="Editar variable"
                                                                        >
                                                                            <FiEdit3 className="w-4 h-4" />
                                                                        </button>
                                                                    )}
                                                                    {user?.permisos?.includes('Eliminar_Variables') && (
                                                                        <button
                                                                            onClick={() => handleOpenModalDelete(variable)}
                                                                            className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-md transition-colors duration-200"
                                                                            title="Eliminar variable"
                                                                        >
                                                                            <FiTrash2 className="w-4 h-4" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </motion.tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* No results message */}
                                    {filteredVariables.length === 0 && !loading && (
                                        <div className="text-center py-8">
                                            <p className="text-gray-500">No se encontraron variables que coincidan con la búsqueda.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </Card>
                    </div>

                    {/* Modal para Editar Variable */}
                    <AnimatePresence>
                        {openModalEdit && (
                            <div 
                                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center modal-backdrop"
                                style={{ 
                                    zIndex: 9999,
                                    backdropFilter: 'blur(4px)',
                                    WebkitBackdropFilter: 'blur(4px)'
                                }}
                                onClick={(e) => {
                                    if (e.target === e.currentTarget && !disabled) {
                                        setOpenModalEdit(false);
                                    }
                                }}
                            >
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                    className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 overflow-hidden"
                                    style={{ zIndex: 10000 }}
                                >
                                    {/* Header */}
                                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                                        <div className="flex items-center gap-3">
                                            <FiEdit3 className="w-6 h-6 text-indigo-600" />
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                Editar Variable
                                            </h3>
                                        </div>
                                        <button
                                            onClick={() => setOpenModalEdit(false)}
                                            className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                                        >
                                            <FiX className="w-5 h-5 text-gray-500" />
                                        </button>
                                    </div>

                                    {/* Form */}
                                    <div className="p-6 space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Variable
                                            </label>
                                            <input
                                                type="text"
                                                value={editForm.Variable}
                                                disabled
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Valor
                                            </label>
                                            <textarea
                                                value={editForm.value}
                                                onChange={(e) => setEditForm({ ...editForm, value: e.target.value })}
                                                rows={3}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                                                placeholder="Valor de la variable"
                                            />
                                        </div>
                                        {user?.permisos?.includes('Ver_Variables') && (
                                            <div>
                                                <label className="flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={editForm.visible}
                                                        onChange={(e) => setEditForm({ ...editForm, visible: e.target.checked })}
                                                        className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                    />
                                                    <span className="ml-2 text-sm text-gray-700">
                                                        Variable visible para los usuarios
                                                    </span>
                                                </label>
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3 p-6 bg-gray-50">
                                        <button
                                            onClick={handleConfirmEdit}
                                            disabled={disabled}
                                            className="flex-1 px-4 py-2 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                        >
                                            {disabled ? 'Guardando...' : 'Guardar cambios'}
                                        </button>
                                        <button
                                            onClick={() => setOpenModalEdit(false)}
                                            disabled={disabled}
                                            className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>

                    {/* Modal para Agregar Variable */}
                    <AnimatePresence>
                        {openModalMessageAdd && (
                            <div 
                                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center modal-backdrop"
                                style={{ 
                                    zIndex: 9999,
                                    backdropFilter: 'blur(4px)',
                                    WebkitBackdropFilter: 'blur(4px)'
                                }}
                                onClick={(e) => {
                                    if (e.target === e.currentTarget && !disabled) {
                                        setOpenModalMessageAdd(false);
                                    }
                                }}
                            >
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                    className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 overflow-hidden"
                                    style={{ zIndex: 10000 }}
                                >
                                    {/* Header */}
                                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                                        <div className="flex items-center gap-3">
                                            <FiPlus className="w-6 h-6 text-indigo-600" />
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                Agregar Variable
                                            </h3>
                                        </div>
                                        <button
                                            onClick={() => setOpenModalMessageAdd(false)}
                                            className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                                        >
                                            <FiX className="w-5 h-5 text-gray-500" />
                                        </button>
                                    </div>

                                    {/* Form */}
                                    <div className="p-6 space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Nombre de la Variable
                                            </label>
                                            <input
                                                type="text"
                                                value={variable.Variable}
                                                onChange={(e) => setVariable({ ...variable, Variable: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                                                placeholder="Nombre de la variable"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Valor
                                            </label>
                                            <textarea
                                                value={variable.Valor}
                                                onChange={(e) => setVariable({ ...variable, Valor: e.target.value })}
                                                rows={3}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                                                placeholder="Valor de la variable"
                                            />
                                        </div>
                                        {user?.permisos?.includes('Ver_Variables') && (
                                            <div>
                                                <label className="flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={variable.visible}
                                                        onChange={(e) => setVariable({ ...variable, visible: e.target.checked })}
                                                        className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                    />
                                                    <span className="ml-2 text-sm text-gray-700">
                                                        Variable visible para los usuarios
                                                    </span>
                                                </label>
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3 p-6 bg-gray-50">
                                        <button
                                            onClick={handleModalOpenAdd}
                                            disabled={disabled}
                                            className="flex-1 px-4 py-2 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                        >
                                            Agregar Variable
                                        </button>
                                        <button
                                            onClick={() => setOpenModalMessageAdd(false)}
                                            disabled={disabled}
                                            className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>

                    {/* Modales de confirmación existentes */}
                    <ModalMessage
                        isOpen={openModalMessage}
                        onClose={() => setOpenModalMessage(false)}
                        message={message}
                        textBtn1="Aceptar"
                        btn1={() => setOpenModalMessage(false)}
                        disable={disabled}
                    />

                    <ModalMessage
                        isOpen={openModalMessageAdd && message.includes('Continuar')}
                        onClose={() => setOpenModalMessageAdd(false)}
                        message={message}
                        textBtn1="Continuar"
                        textBtn2="Cancelar"
                        btn1={handleConfirmAdd}
                        btn2={() => setOpenModalMessageAdd(false)}
                        disable={disabled}
                    />

                    <ModalMessage
                        isOpen={openModalMessageDelete}
                        onClose={() => setOpenModalMessageDelete(false)}
                        message={message}
                        textBtn1="Continuar"
                        textBtn2="Cancelar"
                        btn1={handleConfirmDelete}
                        btn2={() => setOpenModalMessageDelete(false)}
                        disable={disabled}
                    />
                </main>
            </div>
        </div>
    );
}

export default AdminVariables;