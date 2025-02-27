import '../css/adminVariables.css';
import '../css/generalModulos.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { useState } from 'react';
import imgEdit from '../assets/images/editar.png';
import imgDelete from '../assets/images/eliminar.png';

const AdminVariables = () => {
    const [variables, setVariables] = useState([
        { key: 'year', label: 'Año', value: '2024' },
        { key: 'period', label: 'Periodo', value: '1' },
        { key: 'var1', label: 'Nombre', value: '' },
        { key: 'var2', label: 'Nombre', value: '' },
        { key: 'var3', label: 'Nombre', value: '' },
        { key: 'var4', label: 'Nombre', value: '' },
        { key: 'var5', label: 'Nombre', value: '' },
        { key: 'var6', label: 'Nombre', value: '' },
        { key: 'var7', label: 'Nombre', value: '' },
        { key: 'var8', label: 'Nombre', value: '' },
    ]);

    const handleChange = (key, newValue) => {
        setVariables(prev => prev.map(v => v.key === key ? { ...v, value: newValue } : v));
    };

    const chunks = (arr, size) => {
        const chunked = [];
        for (let i = 0; i < arr.length; i += size) {
            chunked.push(arr.slice(i, i + size));
        }
        return chunked;
    };

    // Ajustamos el número de columnas basado en el espacio disponible
    const columnVariables = chunks(variables, Math.ceil(variables.length / 3));

    return (
        <div className="app-container">
            <Header />
            <div className="main-container">
                <Sidebar />
                <main className="main-content">
                    <div className="content_base">
                        <div className="flex flex-col flex-1">
                            <h2 className="var-title">Listado de variables</h2>

                            {/* Modificamos el grid para que sea más adaptativo */}
                            <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-1 mb-8">
                                {variables.map(({ key, label, value }) => (
                                    <div key={key} className="flex items-center justify-center mr-1 mb-3">
                                        <label className="text-sm text-black font-bold w-14 md:w-16 flex-shrink-0 truncate">
                                            {label}
                                        </label>
                                        <div className="flex items-center flex-1 min-w-0 space-x-1">
                                            <input
                                                type="text"
                                                value={value}
                                                onChange={(e) => handleChange(key, e.target.value)}
                                                className="border rounded text-sm h-6 px-1 flex-1 min-w-0 max-w-[120px] bg-white"
                                            />
                                            <div className="flex items-center flex-shrink-0 space-x-1">
                                                <button className="flex items-center justify-center w-6 h-6">
                                                    <img
                                                        src={imgEdit}
                                                        alt="Editar"
                                                        className="h-5 w-5"
                                                    />
                                                </button>
                                                <button className="flex items-center justify-center w-6 h-6">
                                                    <img
                                                        src={imgDelete}
                                                        alt="Eliminar"
                                                        className="h-5 w-5"
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4">
                                <h3 className="var-title">Agregar variable</h3>
                                <div className="flex flex-wrap items-start gap-2 mt-2">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <label className="text-sm text-black font-bold w-14 ">Nombre</label>
                                        <input
                                            type="text"
                                            className="border rounded text-sm h-6 px-1 flex-1 min-w-0 max-w-[120px] bg-white"
                                        />
                                    </div>
                                    <div className="flex items-center gap-3 min-w-0">
                                        <label className="text-sm text-black font-bold">Valor</label>
                                        <input
                                            type="text"
                                            className="border rounded text-sm h-6 px-1 flex-1 min-w-0 max-w-[120px] bg-white"
                                        />
                                    </div>
                                    <button className="bg-purple-600 text-white px-3 h-8 rounded text-sm hover:bg-purple-700 flex items-center gap-1">
                                        <span>+</span>
                                        Agregar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default AdminVariables;