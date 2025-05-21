import React, { useState } from 'react';
import '../css/generalModulos.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import ModalMessage from '../components/modalMessage';
import imgEdit from '../assets/images/editar.png';
import { FaLink, FaShieldAlt, FaSearch } from "react-icons/fa";
import imgCerrar from '../assets/images/cerrar.png';

// Mock data
const MOCK_GROUPS = [
  {
    name: "Admin_Global",
    users: ["example@mobilityado.com", "example@mobilityado.com"],
    permisos: ["Extracción", "Sincronización", "Ver_Logs"]
  },
  {
    name: "Auditor",
    users: ["example@mobilityado.com"],
    permisos: ["Ver_Logs", "Descargar_Logs"]
  },
  {
    name: "users_nivel1",
    users: ["example@mobilityado.com", "example@mobilityado.com"],
    permisos: ["Ver_Variables", "Editar_Variables"]
  }
];

const MOCK_PERMISOS = [
  "Ejecutar_Procesos",
  "Sincronizar",
  "Ver_logs",
  "Editar_variables",
  "Eliminar_Variables",
  "Editar_Historicos",
  "Ejemplo_permiso",
  "Ejemplo_permiso",
  "Ejemplo_permiso",
  "Ejemplo_permiso"
];

// Mock permisos detalle para la sección de permisos
const MOCK_PERMISOS_DETALLE = [
  {
    permiso: "Crear_Variables",
    descripcion: "Permite crear variables en el módulo de Administración de Variables",
    grupos: ["Admin_Global"]
  },
  {
    permiso: "Descargar_Logs",
    descripcion: "Permite descargar los Logs consultados en archivo excel en el módulo de Logs",
    grupos: ["Auditor", "Admin_Global"]
  },
  {
    permiso: "Editar_Variables",
    descripcion: "Permite editar variables en el módulo de Administración de Variables",
    grupos: ["Admin_Global", "Users_nivel1"]
  },
  {
    permiso: "Eliminar_Variables",
    descripcion: "Permite eliminar variables en el módulo de Administración de Variables",
    grupos: ["Admin_Global"]
  }
];

const AdminPermisos = () => {
  const [tab, setTab] = useState('asignaciones');
  const [searchGroup, setSearchGroup] = useState('');
  const [groups, setGroups] = useState(MOCK_GROUPS);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalMessageOpen, setModalMessageOpen] = useState(false);

  // Modal permisos
  const [searchPermiso, setSearchPermiso] = useState('');
  const [allPermisos] = useState(MOCK_PERMISOS);
  const [checkedPermisos, setCheckedPermisos] = useState([]);

  // Permisos tab
  const [searchPermisoTab, setSearchPermisoTab] = useState('');

  // Abrir modal de edición de permisos
  const handleEditPermisos = (group) => {
    setSelectedGroup(group);
    setCheckedPermisos(group.permisos || []);
    setModalOpen(true);
  };

  // Guardar cambios de permisos
  const handleGuardarCambios = () => {
    setGroups(prev =>
      prev.map(g =>
        g.name === selectedGroup.name
          ? { ...g, permisos: checkedPermisos }
          : g
      )
    );
    setModalOpen(false);
    setModalMessage('Permisos actualizados correctamente');
    setModalMessageOpen(true);
  };

  // Checkbox permisos
  const handleCheckPermiso = (permiso) => {
    setCheckedPermisos(prev =>
      prev.includes(permiso)
        ? prev.filter(p => p !== permiso)
        : [...prev, permiso]
    );
  };

  // Filtros de búsqueda
  const filteredGroups = groups.filter(g =>
    g.name.toLowerCase().includes(searchGroup.toLowerCase())
  );

  const filteredPermisos = allPermisos.filter(p =>
    p.toLowerCase().includes(searchPermiso.toLowerCase())
  );

  const filteredPermisosDetalle = MOCK_PERMISOS_DETALLE.filter(p =>
    p.permiso.toLowerCase().includes(searchPermisoTab.toLowerCase())
  );

  const onClose = () => {
    setModalOpen(false);
    setModalMessageOpen(false);
  };

  const handleBackgroundClick = (e) => {
    if (e.target.className === 'modal') {
      onClose();
    }
  };

  return (
    <div className="app-container">
      <Header />
      <div className="main-container">
        <Sidebar />
        <main className="main-content">
          <div className="content_base">
            <div style={{ width: '100%' }}>
              <h2 style={{ color: '#6b76a0', fontSize: 18, fontWeight: 'bold', marginBottom: 18 }}>Panel de administración</h2>
              {/* Tabs */}
              <div style={{ display: 'flex', gap: 0, marginBottom: 18 }}>
                <button
                  className="tab-btn"
                  style={{
                    border: '1px solid #a191c5',
                    borderRight: 'none',
                    borderRadius: '8px 0 0 8px',
                    padding: '7px 28px 7px 18px',
                    background: tab === 'asignaciones' ? '#fff' : '#fff',
                    color: tab === 'asignaciones' ? '#6d28d9' : '#22223b',
                    fontWeight: 'bold',
                    fontSize: 16,
                    position: 'relative',
                    outline: 'none',
                    boxShadow: tab === 'asignaciones' ? '0 2px 0 0 #a191c5' : 'none',
                    borderBottom: tab === 'asignaciones' ? '3px solid #a191c5' : '1px solid #a191c5',
                    zIndex: tab === 'asignaciones' ? 2 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer'
                  }}
                  onClick={() => setTab('asignaciones')}
                >
                  <FaLink style={{ fontSize: 18 }} />
                  Asignaciones
                </button>
                <button
                  className="tab-btn"
                  style={{
                    border: '1px solid #a191c5',
                    borderLeft: 'none',
                    borderRadius: '0 8px 8px 0',
                    padding: '7px 28px 7px 18px',
                    background: tab === 'permisos' ? '#fff' : '#fff',
                    color: tab === 'permisos' ? '#6d28d9' : '#22223b',
                    fontWeight: 'bold',
                    fontSize: 16,
                    position: 'relative',
                    outline: 'none',
                    boxShadow: tab === 'permisos' ? '0 2px 0 0 #a191c5' : 'none',
                    borderBottom: tab === 'permisos' ? '3px solid #a191c5' : '1px solid #a191c5',
                    zIndex: tab === 'permisos' ? 2 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer'
                  }}
                  onClick={() => setTab('permisos')}
                >
                  <FaShieldAlt style={{ fontSize: 18 }} />
                  Permisos
                </button>
              </div>
              {/* Barra de búsqueda */}
              {tab === 'asignaciones' && (
                <div style={{ marginBottom: 18, position: 'relative', width: 340 }}>
                  <input
                    type="text"
                    placeholder="Buscar Grupo"
                    value={searchGroup}
                    onChange={e => setSearchGroup(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 38px 8px 16px',
                      borderRadius: 24,
                      border: '1px solid #a191c5',
                      fontSize: 15,
                      background: '#fff'
                    }}
                  />
                  <FaSearch style={{
                    position: 'absolute',
                    right: 16,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#a191c5',
                    fontSize: 18,
                  }} />
                  <br />
                </div>
              )}
              {tab === 'permisos' && (
                <div style={{ marginBottom: 18, position: 'relative', width: 340 }}>
                  <input
                    type="text"
                    placeholder="Buscar Permiso"
                    value={searchPermisoTab}
                    onChange={e => setSearchPermisoTab(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 38px 8px 16px',
                      borderRadius: 24,
                      border: '1px solid #a191c5',
                      fontSize: 15,
                      background: '#fff'
                    }}
                  />
                  <FaSearch style={{
                    position: 'absolute',
                    right: 16,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#a191c5',
                    fontSize: 18
                  }} />
                </div>
              )}
              {/* Sección de asignaciones */}
              {tab === 'asignaciones' && (
                <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8 }}>
                  <thead>
                    <tr style={{ background: '#f3f4f6' }}>
                      <th style={{ padding: 12, textAlign: 'left' }}>Grupo</th>
                      <th style={{ padding: 12, textAlign: 'left' }}>Usuarios</th>
                      <th style={{ padding: 12, textAlign: 'left' }}>Permisos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGroups.map(group => (
                      <tr key={group.name} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: 12, fontWeight: 'bold' }}>{group.name}</td>
                        <td style={{ padding: 12 }}>
                          {group.users.map((u, i) => (
                            <div key={i} style={{ fontSize: 14 }}>{u}</div>
                          ))}
                        </td>
                        <td style={{ padding: 12 }}>
                          <span
                            style={{
                              cursor: 'pointer',
                              verticalAlign: 'middle'
                            }}
                            onClick={() => handleEditPermisos(group)}
                          >
                            <img src={imgEdit} alt="Editar" style={{ width: 20, verticalAlign: 'middle', marginBottom: 10 }} />
                          </span>
                          {group.permisos.map((permiso, i) => (
                            <span
                              key={i}
                              style={{
                                background: '#ede9fe',
                                color: '#6d28d9',
                                borderRadius: 8,
                                padding: '3px 10px',
                                marginRight: 6,
                                fontSize: 14,
                                display: 'inline-block',
                              }}
                            >
                              {permiso}
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {/* Sección de permisos */}
              {tab === 'permisos' && (
                <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8 }}>
                  <thead>
                    <tr style={{ background: '#f3f4f6' }}>
                      <th style={{ padding: 12, textAlign: 'left' }}>Permiso</th>
                      <th style={{ padding: 12, textAlign: 'left' }}>Descripción</th>
                      <th style={{ padding: 12, textAlign: 'left' }}>Grupos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPermisosDetalle.map((permiso, idx) => (
                      <tr key={permiso.permiso} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: 12, fontWeight: 'bold' }}>{permiso.permiso}</td>
                        <td style={{ padding: 12, fontSize: 15 }}>{permiso.descripcion}</td>
                        <td style={{ padding: 12 }}>
                          {permiso.grupos.map((g, i) => (
                            <span
                              key={i}
                              style={{
                                background: '#ede9fe',
                                color: '#6d28d9',
                                borderRadius: 8,
                                padding: '3px 10px',
                                marginRight: 6,
                                fontSize: 14,
                                display: 'inline-block'
                              }}
                            >
                              {g}
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
          {/* Modal de edición de permisos */}
          {modalOpen && (
            <div className="modal" style={{ zIndex: 2000 }} onClick={handleBackgroundClick}>
              <div className="modal__container" style={{ maxWidth: 480, width: '95%' }}>
                <div className='modal__close'>
                  <img src={imgCerrar} alt="Cerrar" onClick={onClose} />
                </div>
                <div className="modal__header" style={{ textAlign: 'center', marginBottom: 18 }}>
                  <h2 className="modal__title" style={{ color: '#6b76a0', fontWeight: 'bold', fontSize: 18 }}>
                    Permisos: {selectedGroup?.name}
                  </h2>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder="Buscar permiso"
                    value={searchPermiso}
                    onChange={e => setSearchPermiso(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 24,
                      border: '1px solid #a191c5',
                      fontSize: 15,
                      marginBottom: 8
                    }}
                  />
                </div>
                <div style={{ marginBottom: 12, color: '#333', fontSize: 15 }}>
                  Seleccione los permisos que desea agregar al grupo
                </div>
                <div style={{
                  border: '1px solid #a191c5',
                  borderRadius: 24,
                  padding: 18,
                  maxHeight: 320,
                  overflowY: 'auto',
                  marginBottom: 18
                }}>
                  {filteredPermisos.map((permiso, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                      <input
                        type="checkbox"
                        checked={checkedPermisos.includes(permiso)}
                        onChange={() => handleCheckPermiso(permiso)}
                        style={{ marginRight: 10, width: 18, height: 18 }}
                        id={`permiso-${i}`}
                      />
                      <label htmlFor={`permiso-${i}`} style={{ fontSize: 16, cursor: 'pointer' }}>{permiso}</label>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    className="sync__button"
                    style={{
                      background: '#a191c5',
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: 16,
                      borderRadius: 8,
                      padding: '8px 24px'
                    }}
                    onClick={handleGuardarCambios}
                  >
                    Guardar cambios
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* Modal de mensaje */}
          <ModalMessage
            isOpen={modalMessageOpen}
            onClose={() => setModalMessageOpen(false)}
            message={modalMessage}
            textBtn1="Aceptar"
            btn1={() => setModalMessageOpen(false)}
          />
        </main>
      </div>
    </div>
  );
};

export default AdminPermisos;