import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiDatabase,
  FiPlus,
  FiSearch,
  FiEdit3,
  FiTrash2,
  FiFilter,
  FiRefreshCw,
} from "react-icons/fi";
import "../css/administradorCatalogos.css";
import "../css/generalModulos.css";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import fondo2 from '/fondo2.jpg';
import ModalMessage from "../components/modalMessage";
import CatalogoForm from "../components/CatalogoForm";
import { 
  obtenerCatalogos, 
  obtenerTiposCatalogo, 
  obtenerMetadatosTabla,
  obtenerTablasPorTipo,
  obtenerCatalogosDimensiones,
  obtenerCatalogosConfiguracion,
  crearCatalogo, 
  actualizarCatalogo, 
  eliminarCatalogo,
  obtenerCatalogoPorId,
  reordenarCatalogos 
} from '../api/adminCatalogos';

const AdministradorCatalogos = () => {
  const [tipoTabla, setTipoTabla] = useState("");
  const [nombreTabla, setNombreTabla] = useState("");
  const [tablasDisponibles, setTablasDisponibles] = useState([]);
  const [tiposCatalogo, setTiposCatalogo] = useState([]);
  const [catalogos, setCatalogos] = useState([]);
  const [metadatos, setMetadatos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    orden: 0
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
    trigger: false
  });

  // Card component similar to other modules
  const Card = ({ children, className = "", icon: Icon, title, subtitle }) => (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`}
      style={{ position: 'relative', zIndex: 3 }}
    >
      {(title || Icon) && (
        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
          {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            )}
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          </div>
        </div>
      )}
      {children}
    </div>
  );

  // TabButton component
  const TabButton = ({ active, onClick, children, icon: Icon }) => (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-all duration-200 border-b-2 ${
        active
          ? "text-indigo-600 border-indigo-600 bg-indigo-50"
          : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300"
      }`}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );

  // Cargar tipos de catálogo al inicializar
  useEffect(() => {
    const cargarTipos = async () => {
      try {
        console.log('Cargando tipos de catálogo...');
        const response = await obtenerTiposCatalogo();
        console.log('Respuesta de obtenerTiposCatalogo:', response);
        
        // La respuesta viene directamente del backend sin wrapper success
        if (response && response.tipos) {
          console.log('Tipos de catálogo obtenidos:', response.tipos);
          setTiposCatalogo(response.tipos);
        } else {
          console.error('Error: respuesta sin tipos:', response);
        }
      } catch (error) {
        console.error('Error al cargar tipos de catálogo:', error);
        setModalMessage('Error al cargar tipos de catálogo');
      }
    };
    cargarTipos();
  }, []);

  // Cargar tablas disponibles cuando cambia el tipo - USANDO CATÁLOGOS REALES
  useEffect(() => {
    const cargarTablas = async () => {
      if (!tipoTabla) {
        console.log('No hay tipo de tabla seleccionado');
        setTablasDisponibles([]);
        return;
      }

      console.log('Cargando tablas para tipo:', tipoTabla);

      try {
        setLoading(true);

        // Usar la función de la API en vez de fetch directo
        const data = await obtenerTablasPorTipo(tipoTabla);
        console.log('Respuesta de obtenerTablasPorTipo:', data);

        let tablasFormateadas = [];
        if (data && data.tablas) {
          tablasFormateadas = data.tablas.map(cat => ({
            nombre: cat.tableName || cat.nombre,
            // // Solo descripción genérica, sin acceso
            // descripcion: cat.descripcion || `Catálogo de ${tipoTabla === 'DI_' ? 'dimensión' : 'configuración'}`,
            // tipo: cat.tipo,
            // confianza: cat.confianza,
            // acceso: cat.acceso,
            // esJerarquico: cat.acceso === 'JERARQUICO',
            // patrones: cat.patrones
          }));
          setTablasDisponibles(tablasFormateadas);
        } else {
          setTablasDisponibles([]);
        }
      } catch (error) {
        console.error('Error al cargar tablas:', error);
        setModalMessage(`Error al cargar tablas disponibles: ${error.message}`);
        setTablasDisponibles([]);
      } finally {
        setLoading(false);
      }
    };
    cargarTablas();
  }, [tipoTabla]);

  // Debug para monitorear cambios en tablasDisponibles
  useEffect(() => {
    console.log('tablasDisponibles cambió:', tablasDisponibles);
    console.log('Longitud de tablasDisponibles:', tablasDisponibles.length);
    console.log('tipoTabla actual:', tipoTabla);
  }, [tablasDisponibles]);

  // Cargar datos de la tabla seleccionada
  useEffect(() => {
    const cargarDatos = async () => {
      if (!nombreTabla) {
        setCatalogos([]);
        return;
      }
      
      try {
        setLoading(true);
        const response = await obtenerCatalogos({
          nombreTabla,
          busqueda: searchTerm,
          estado: 'Activo',
          limit: pagination.limit,
          offset: (pagination.page - 1) * pagination.limit
        });
        
        if (response && response.catalogos) {
          setCatalogos(response.catalogos);
          setPagination(prev => ({
            ...prev,
            total: response.total || 0,
            totalPages: response.totalPages || 0
          }));
        } else {
          setCatalogos([]);
        }
      } catch (error) {
        console.error('Error al cargar datos:', error);
        setModalMessage('Error al cargar datos del catálogo');
        setCatalogos([]);
      } finally {
        setLoading(false);
      }
    };
    
    // Resetear página al cambiar tabla
    if (nombreTabla && pagination.page !== 1) {
      setPagination(prev => ({ ...prev, page: 1 }));
    } else {
      cargarDatos();
    }
  }, [nombreTabla, searchTerm, pagination.page, pagination.limit, pagination.trigger]);

  // Cargar metadatos cuando cambia la tabla
  useEffect(() => {
    const cargarMetadatos = async () => {
      if (!nombreTabla) {
        setMetadatos([]);
        return;
      }
      
      try {
        const response = await obtenerMetadatosTabla(nombreTabla);
        if (response && response.metadatos) {
          setMetadatos(response.metadatos);
        }
      } catch (error) {
        console.error('Error al cargar metadatos:', error);
        setMetadatos([]);
      }
    };
    
    cargarMetadatos();
  }, [nombreTabla]);

  // Función para identificar columnas principales
  const identificarColumnas = (metadatos) => {
    if (!metadatos || metadatos.length === 0) return {};
    
    const columnas = {};
    
    // Buscar columna ID (SK_*)
    columnas.id = metadatos.find(col => col.nombre.startsWith('SK_'))?.nombre || metadatos[0]?.nombre;
    
    // Buscar columna descripción (DX_*Dsc)
    columnas.descripcion = metadatos.find(col => col.nombre.includes('Dsc'))?.nombre;
    
    // Buscar columna orden (DN_*Orden o DN_Orden)
    columnas.orden = metadatos.find(col => col.nombre.includes('Orden'))?.nombre;
    
    // Buscar columna estado (DN_ESTATUS_CODIGO)
    columnas.estado = metadatos.find(col => col.nombre === 'DN_ESTATUS_CODIGO')?.nombre;
    
    return columnas;
  };

  // Función para obtener valor de una columna
  const obtenerValorColumna = (record, columnName, tipo = 'texto') => {
    if (!columnName || !record[columnName]) return '';
    
    const valor = record[columnName];
    
    if (tipo === 'estado') {
      return valor === true || valor === 1 ? 'Activo' : 'Inactivo';
    }
    
    return valor;
  };

  // Funciones para manejar las acciones
  const recargarDatos = () => {
    // Trigger para forzar recarga de datos
    setPagination(prev => ({ 
      ...prev, 
      page: 1,
      trigger: !prev.trigger // Agregar trigger para forzar recarga
    }));
  };

  const handleAddRecord = () => {
    setEditingRecord(null);
    setFormData({
      nombre: "",
      descripcion: "",
      orden: 0
    });
    setModalOpen(true);
  };

  const handleEditRecord = (record) => {
    setEditingRecord(record);
    setFormData({
      nombre: record.nombre || "",
      descripcion: record.descripcion || "",
      orden: record.orden || 0
    });
    setModalOpen(true);
  };

  const handleDeleteRecord = async (id) => {
    if (!nombreTabla) return;
    
    try {
      const response = await eliminarCatalogo(id, nombreTabla);
      if (response) {
        setModalMessage('Registro eliminado correctamente');
        recargarDatos(); // Recargar datos
      }
    } catch (error) {
      console.error('Error al eliminar:', error);
      setModalMessage('Error al eliminar el registro');
    }
  };

  const handleSaveRecord = async (formData) => {
    if (!nombreTabla) return;
    
    try {
      let response;
      if (editingRecord) {
        // Actualizar registro existente
        const id = editingRecord.id || editingRecord[Object.keys(editingRecord)[0]];
        response = await actualizarCatalogo(id, nombreTabla, formData);
      } else {
        // Crear nuevo registro
        response = await crearCatalogo(nombreTabla, formData);
      }
      
      if (response) {
        setModalMessage(editingRecord ? 'Registro actualizado correctamente' : 'Registro creado correctamente');
        setModalOpen(false); // Cerrar modal del formulario
        recargarDatos(); // Recargar datos
      }
    } catch (error) {
      console.error('Error al guardar:', error);
      setModalMessage('Error al guardar el registro');
    }
  };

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
        <main className="main-content p-6" style={{ position: 'relative', zIndex: 2, backgroundColor: 'transparent' }}>
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Administrador de Catálogos
                </h1>
                <p className="text-gray-600">
                  Gestiona los catálogos de dimensiones y tablas de hechos
                </p>
              </div>
            </div>

            {/* Filters Card */}
            <Card
              title="Filtros de Búsqueda"
              subtitle="Configure los parámetros de consulta"
              icon={FiFilter}
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de tabla
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                    value={tipoTabla}
                    onChange={(e) => setTipoTabla(e.target.value)}
                  >
                    <option value="">Seleccionar tipo</option>
                    {tiposCatalogo.map(tipo => (
                      <option key={tipo.id} value={tipo.id}>
                        {tipo.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tabla
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                    value={nombreTabla}
                    onChange={(e) => setNombreTabla(e.target.value)}
                    disabled={!tipoTabla || tablasDisponibles.length === 0}
                  >
                    <option value="">Seleccionar tabla</option>
                    {tablasDisponibles.map(tabla => (
                      <option key={tabla.nombre} value={tabla.nombre}>
                        {tabla.nombre} - {tabla.descripcion || tabla.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buscar
                  </label>
                  <input
                    type="text"
                    placeholder="Buscar en registros..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                  />
                </div>
              </div>
            </Card>

            {/* Data Management Card */}
            <Card
              title="Gestión de Registros"
              subtitle="Administre los registros del catálogo seleccionado"
              icon={FiDatabase}
            >
              {/* Search and Add */}
              <div className="flex justify-between items-center mb-6">
                <div className="relative flex-1 max-w-md">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar registros..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                  />
                </div>

                <button
                  onClick={handleAddRecord}
                  className="ml-4 flex items-center gap-2 px-4 py-2 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200"
                >
                  <FiPlus className="w-4 h-4" />
                  Agregar Registro
                </button>
              </div>

              {/* Table */}
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        {metadatos.map((columna) => (
                          <th 
                            key={columna.nombre}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {columna.nombre.replace(/^(SK_|DX_|DN_|KN_)/, '').replace(/Dsc$/, '')}
                          </th>
                        ))}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan={metadatos.length + 1} className="px-6 py-8 text-center">
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                              <span className="ml-2 text-gray-500">Cargando...</span>
                            </div>
                          </td>
                        </tr>
                      ) : !nombreTabla ? (
                        <tr>
                          <td colSpan={metadatos.length + 1} className="px-6 py-8 text-center text-gray-500">
                            Seleccione una tabla para ver los registros
                          </td>
                        </tr>
                      ) : catalogos.length === 0 ? (
                        <tr>
                          <td colSpan={metadatos.length + 1} className="px-6 py-8 text-center text-gray-500">
                            No hay registros disponibles
                          </td>
                        </tr>
                      ) : (
                        catalogos.map((record, index) => (
                        <motion.tr
                          key={record[metadatos[0]?.nombre] || index}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="hover:bg-gray-50 transition-colors duration-200"
                        >
                          {metadatos.map((columna) => (
                            <td 
                              key={columna.nombre}
                              className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                            >
                              {columna.nombre === 'DN_ESTATUS_CODIGO' ? (
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    record[columna.nombre] === true || record[columna.nombre] === 1
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {record[columna.nombre] === true || record[columna.nombre] === 1 ? 'Activo' : 'Inactivo'}
                                </span>
                              ) : (
                                record[columna.nombre]
                              )}
                            </td>
                          ))}
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEditRecord(record)}
                                className="text-indigo-600 hover:text-indigo-900 p-1 hover:bg-indigo-100 rounded transition-colors duration-200"
                                title="Editar"
                              >
                                <FiEdit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteRecord(record[metadatos[0]?.nombre])}
                                className="text-red-600 hover:text-red-900 p-1 hover:bg-red-100 rounded transition-colors duration-200"
                                title="Eliminar"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>

            {/* Modal para agregar/editar */}
            <AnimatePresence>
              {modalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6"
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      {editingRecord ? "Editar Registro" : "Agregar Registro"}
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Nombre
                        </label>
                        <input
                          type="text"
                          value={formData.nombre}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              nombre: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="Ingrese el nombre"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Descripción
                        </label>
                        <input
                          type="text"
                          value={formData.descripcion}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              descripcion: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="Ingrese la descripción"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Orden
                        </label>
                        <input
                          type="number"
                          value={formData.orden}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              orden: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="Ingrese el orden"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                      <button
                        onClick={() => setModalOpen(false)}
                        className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => handleSaveRecord(formData)}
                        className="px-4 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 transition-colors duration-200"
                      >
                        {editingRecord ? "Actualizar" : "Agregar"}
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Modal de mensaje */}
            <ModalMessage
              isOpen={!!modalMessage}
              onClose={() => setModalMessage("")}
              message={modalMessage}
              textBtn1="Aceptar"
              btn1={() => setModalMessage("")}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdministradorCatalogos;
