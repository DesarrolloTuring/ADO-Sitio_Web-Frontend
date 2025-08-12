import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSave, FiX, FiLoader } from 'react-icons/fi';

const CatalogoForm = ({ 
    isOpen, 
    onClose, 
    onSave, 
    editingRecord = null, 
    metadatos = [],
    nombreTabla = ''
}) => {
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editingRecord) {
            setFormData(editingRecord);
        } else {
            // Inicializar formulario vacío basado en metadatos
            const initialData = {};
            metadatos.forEach(campo => {
                if (!['DN_ESTATUS_CODIGO', 'DN_TablaProcesoOrden'].includes(campo.nombre)) {
                    initialData[campo.nombre] = '';
                }
            });
            setFormData(initialData);
        }
        setErrors({});
    }, [editingRecord, metadatos]);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
        
        // Limpiar error del campo
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: null
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        metadatos.forEach(campo => {
            if (campo.nullable === 'NO' && 
                !['DN_ESTATUS_CODIGO', 'DN_TablaProcesoOrden'].includes(campo.nombre) &&
                (!formData[campo.nombre] || formData[campo.nombre].toString().trim() === '')) {
                newErrors[campo.nombre] = 'Este campo es obligatorio';
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            await onSave(formData);
            onClose();
        } catch (error) {
            console.error('Error al guardar:', error);
        } finally {
            setLoading(false);
        }
    };

    const getInputType = (campo) => {
        switch (campo.tipo.toLowerCase()) {
            case 'int':
            case 'integer':
            case 'bigint':
            case 'smallint':
            case 'tinyint':
                return 'number';
            case 'decimal':
            case 'numeric':
            case 'float':
            case 'real':
                return 'number';
            case 'bit':
                return 'checkbox';
            case 'date':
                return 'date';
            case 'datetime':
            case 'datetime2':
                return 'datetime-local';
            default:
                return 'text';
        }
    };

    const renderInput = (campo) => {
        const inputType = getInputType(campo);
        const fieldName = campo.nombre;
        const value = formData[fieldName] || '';

        if (inputType === 'checkbox') {
            return (
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id={fieldName}
                        checked={!!value}
                        onChange={(e) => handleInputChange(fieldName, e.target.checked)}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor={fieldName} className="ml-2 block text-sm text-gray-700">
                        {campo.nombre.replace(/[_]/g, ' ').replace(/([A-Z])/g, ' $1').trim()}
                    </label>
                </div>
            );
        }

        return (
            <div>
                <label htmlFor={fieldName} className="block text-sm font-medium text-gray-700 mb-1">
                    {campo.nombre.replace(/[_]/g, ' ').replace(/([A-Z])/g, ' $1').trim()}
                    {campo.nullable === 'NO' && <span className="text-red-500 ml-1">*</span>}
                </label>
                <input
                    type={inputType}
                    id={fieldName}
                    value={value}
                    onChange={(e) => handleInputChange(fieldName, e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                        errors[fieldName] ? 'border-red-300' : 'border-gray-300'
                    }`}
                    maxLength={campo.longitud || undefined}
                    step={inputType === 'number' ? 'any' : undefined}
                />
                {errors[fieldName] && (
                    <p className="text-red-500 text-xs mt-1">{errors[fieldName]}</p>
                )}
            </div>
        );
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {editingRecord ? 'Editar Registro' : 'Nuevo Registro'} - {nombreTabla}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FiX className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
                    <div className="px-6 py-4 space-y-4">
                        {metadatos
                            .filter(campo => !['DN_ESTATUS_CODIGO', 'DN_TablaProcesoOrden'].includes(campo.nombre))
                            .map(campo => (
                                <div key={campo.nombre}>
                                    {renderInput(campo)}
                                </div>
                            ))}
                    </div>

                    <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
                        >
                            {loading ? (
                                <>
                                    <FiLoader className="w-4 h-4 animate-spin" />
                                    <span>Guardando...</span>
                                </>
                            ) : (
                                <>
                                    <FiSave className="w-4 h-4" />
                                    <span>Guardar</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default CatalogoForm;
