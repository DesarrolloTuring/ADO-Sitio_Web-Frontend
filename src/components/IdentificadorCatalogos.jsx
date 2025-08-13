import { useState } from 'react';
import '../css/identificadorCatalogos.css';

const IdentificadorCatalogos = () => {
    const [catalogos, setCatalogos] = useState(null);
    const [loading, setLoading] = useState(false);
    const [tablaVerificar, setTablaVerificar] = useState('');
    const [resultadoVerificacion, setResultadoVerificacion] = useState(null);
    const [estructuraTabla, setEstructuraTabla] = useState(null);

    // Identificar todos los catálogos automáticamente
    const identificarCatalogos = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/catalogos/identificar/automatico', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setCatalogos(data.data);
            } else {
                console.error('Error al identificar catálogos');
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Verificar si una tabla específica es catálogo
    const verificarTabla = async () => {
        if (!tablaVerificar.trim()) return;

        setLoading(true);
        try {
            const response = await fetch(`/api/catalogos/verificar/${tablaVerificar}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setResultadoVerificacion(data);
                
                // Si es catálogo, obtener estructura
                if (data.isCatalog) {
                    obtenerEstructura(tablaVerificar);
                } else {
                    setEstructuraTabla(null);
                }
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Obtener estructura detallada de un catálogo
    const obtenerEstructura = async (nombreTabla) => {
        try {
            const response = await fetch(`/api/catalogos/estructura/${nombreTabla}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setEstructuraTabla(data);
            }
        } catch (error) {
            console.error('Error obteniendo estructura:', error);
        }
    };

    const getConfianzaColor = (confianza) => {
        if (confianza === '100%' || confianza === '95%') return 'text-success';
        if (confianza === '85%') return 'text-warning';
        return 'text-danger';
    };

    const getTipoIcon = (tipo) => {
        switch (tipo) {
            case 'DIMENSION': return '📊';
            case 'CONFIGURACION': return '⚙️';
            case 'FACT_TABLE': return '📈';
            default: return '❓';
        }
    };

    return (
        <div className="identificador-catalogos">
            <div className="header-section">
                <h2>🔍 Identificación Automática de Catálogos</h2>
                <p>Sistema inteligente para identificar catálogos basado en análisis de patrones de estructura</p>
            </div>

            {/* Sección de identificación completa */}
            <div className="card mb-4">
                <div className="card-header">
                    <h3>📋 Identificar Todos los Catálogos</h3>
                </div>
                <div className="card-body">
                    <button 
                        className="btn btn-primary btn-lg"
                        onClick={identificarCatalogos}
                        disabled={loading}
                    >
                        {loading ? 'Analizando...' : 'Identificar Catálogos Automáticamente'}
                    </button>

                    {catalogos && (
                        <div className="resultados-identificacion mt-4">
                            <div className="resumen-stats">
                                <div className="stat-card">
                                    <h4>{catalogos.resumen.totalCatalogos}</h4>
                                    <p>Total Catálogos</p>
                                </div>
                                <div className="stat-card">
                                    <h4>{catalogos.resumen.catalogosDimensiones}</h4>
                                    <p>Dimensiones (DI_)</p>
                                </div>
                                <div className="stat-card">
                                    <h4>{catalogos.resumen.catalogosConfiguracion}</h4>
                                    <p>Configuración (TT_)</p>
                                </div>
                            </div>

                            {/* Catálogos de Dimensiones */}
                            <div className="catalogos-section">
                                <h4>📊 Catálogos de Dimensiones (DI_)</h4>
                                <div className="catalogos-grid">
                                    {catalogos.dimensiones.map((catalogo, index) => (
                                        <div key={index} className="catalogo-card">
                                            <div className="catalogo-header">
                                                <span className="catalogo-icon">{getTipoIcon(catalogo.tipo)}</span>
                                                <span className="catalogo-nombre">{catalogo.tableName}</span>
                                                <span className={`confianza-badge ${getConfianzaColor(catalogo.confianza)}`}>
                                                    {catalogo.confianza}
                                                </span>
                                            </div>
                                            <div className="catalogo-details">
                                                <span className="acceso-tipo">{catalogo.acceso}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Catálogos de Configuración */}
                            <div className="catalogos-section">
                                <h4>⚙️ Catálogos de Configuración (TT_)</h4>
                                <div className="catalogos-grid">
                                    {catalogos.trabajoConfiguracion.map((catalogo, index) => (
                                        <div key={index} className="catalogo-card">
                                            <div className="catalogo-header">
                                                <span className="catalogo-icon">{getTipoIcon(catalogo.tipo)}</span>
                                                <span className="catalogo-nombre">{catalogo.tableName}</span>
                                                <span className={`confianza-badge ${getConfianzaColor(catalogo.confianza)}`}>
                                                    {catalogo.confianza}
                                                </span>
                                            </div>
                                            <div className="catalogo-details">
                                                <div className="patrones-info">
                                                    {catalogo.patrones.surrogateKey && <span className="patron-badge">SK</span>}
                                                    {catalogo.patrones.descriptionField && <span className="patron-badge">DX</span>}
                                                    {catalogo.patrones.orderOrStatus && <span className="patron-badge">DN</span>}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Sección de verificación individual */}
            <div className="card mb-4">
                <div className="card-header">
                    <h3>🔍 Verificar Tabla Individual</h3>
                </div>
                <div className="card-body">
                    <div className="verificacion-form">
                        <div className="input-group">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Nombre de la tabla (ej: DI_Indicadores, TT_WebModulos)"
                                value={tablaVerificar}
                                onChange={(e) => setTablaVerificar(e.target.value)}
                            />
                            <button 
                                className="btn btn-outline-primary"
                                onClick={verificarTabla}
                                disabled={loading || !tablaVerificar.trim()}
                            >
                                Verificar
                            </button>
                        </div>
                    </div>

                    {resultadoVerificacion && (
                        <div className="resultado-verificacion mt-3">
                            <div className={`alert ${resultadoVerificacion.isCatalog ? 'alert-success' : 'alert-warning'}`}>
                                <h5>
                                    {getTipoIcon(resultadoVerificacion.type)} 
                                    {resultadoVerificacion.tabla}
                                </h5>
                                <p>
                                    <strong>Es catálogo:</strong> {resultadoVerificacion.isCatalog ? 'SÍ' : 'NO'}
                                    <br />
                                    <strong>Tipo:</strong> {resultadoVerificacion.type}
                                    <br />
                                    <strong>Confianza:</strong> 
                                    <span className={getConfianzaColor(resultadoVerificacion.confidence)}>
                                        {resultadoVerificacion.confidence}
                                    </span>
                                </p>
                            </div>
                        </div>
                    )}

                    {estructuraTabla && (
                        <div className="estructura-tabla mt-3">
                            <h5>📋 Estructura del Catálogo</h5>
                            <div className="table-responsive">
                                <table className="table table-striped">
                                    <thead>
                                        <tr>
                                            <th>Campo</th>
                                            <th>Tipo</th>
                                            <th>Categoría</th>
                                            <th>Nullable</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {estructuraTabla.estructura.map((campo, index) => (
                                            <tr key={index}>
                                                <td>{campo.columnName}</td>
                                                <td>{campo.dataType}</td>
                                                <td>
                                                    <span className={`badge ${
                                                        campo.fieldType === 'SURROGATE_KEY' ? 'bg-primary' :
                                                        campo.fieldType === 'DESCRIPTION' ? 'bg-info' :
                                                        campo.fieldType === 'NUMERIC_DATA' ? 'bg-success' :
                                                        'bg-secondary'
                                                    }`}>
                                                        {campo.fieldType}
                                                    </span>
                                                </td>
                                                <td>{campo.isNullable === 'YES' ? '✓' : '✗'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Información del algoritmo */}
            <div className="card">
                <div className="card-header">
                    <h3>📚 Cómo Funciona el Algoritmo</h3>
                </div>
                <div className="card-body">
                    <div className="algoritmo-info">
                        <div className="regla">
                            <h5>📊 Regla 1: Dimensiones (DI_)</h5>
                            <p>Todas las tablas que inician con DI_ son catálogos (100% confianza)</p>
                        </div>
                        <div className="regla">
                            <h5>📈 Regla 2: Hechos (FT_)</h5>
                            <p>Las tablas que inician con FT_ NO son catálogos (100% confianza)</p>
                        </div>
                        <div className="regla">
                            <h5>⚙️ Regla 3: Trabajo (TT_)</h5>
                            <p>Para tablas TT_, se evalúan patrones:</p>
                            <ul>
                                <li><strong>SK_*:</strong> Clave surrogate</li>
                                <li><strong>DX_*Nombre/Dsc:</strong> Campos de descripción</li>
                                <li><strong>DN_*Orden/ESTATUS_CODIGO:</strong> Campos de orden o estatus</li>
                            </ul>
                            <p>Es catálogo si tiene ≥2 patrones y &gt;2 columnas</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IdentificadorCatalogos;
