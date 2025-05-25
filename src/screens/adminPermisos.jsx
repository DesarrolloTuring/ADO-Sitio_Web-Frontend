import React, { useState, useEffect } from 'react';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import ModalMessage from '../components/modalMessage';
import imgEdit from '../assets/images/editar.png';
import { FaLink, FaShieldAlt, FaSearch } from "react-icons/fa";
import imgCerrar from '../assets/images/cerrar.png';
import {
  obtenerGruposUsuariosPermisos,
  obtenerPermisos,
  obtenerPermisosConGrupos,
  actualizarPermisosGrupo
} from '../api/adminPermisos';
import { useAuth } from '../context/AuthContext';

const AdminPermisos = () => {
  const [tab, setTab] = useState('asignaciones');
  const [searchGroup, setSearchGroup] = useState('');
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalMessageOpen, setModalMessageOpen] = useState(false);

  // Modal permisos
  const [searchPermiso, setSearchPermiso] = useState('');
  const [allPermisos, setAllPermisos] = useState([]);
  
  const [checkedPermisos, setCheckedPermisos] = useState([]);
  const { user, setUser } = useAuth();

  // Permisos tab
  const [searchPermisoTab, setSearchPermisoTab] = useState('');
  const [permisosDetalle, setPermisosDetalle] = useState([]);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
       
        const resGrupos = await obtenerGruposUsuariosPermisos();
        if (resGrupos && resGrupos.error) {
          throw new Error(resGrupos.error);
        }
        setGroups(resGrupos?.grupos || []);

        // 2. Obtener todos los Permisos
        const resPermisos = await obtenerPermisos();
        if (resPermisos && resPermisos.error) {
          throw new Error(resPermisos.error);
        }
        setAllPermisos(resPermisos?.permisos || []);

        // 3. Obtener Permisos con Grupos
        const resPermisosDetalle = await obtenerPermisosConGrupos();
        if (resPermisosDetalle && resPermisosDetalle.error) {
          throw new Error(resPermisosDetalle.error);
        }
        setPermisosDetalle(resPermisosDetalle?.permisos || []);

      } catch (error) {
        setModalMessage(error.message);
        setModalMessageOpen(true);
        setGroups([]);
        setAllPermisos([]);
        setPermisosDetalle([]);
      }
    };

    loadInitialData();
  }, []);

  // Abrir modal de edición de permisos
  const handleEditPermisos = (group) => {
    setSelectedGroup(group);
    // Asumimos que group.permisos es un array de objetos {id, nombre, ...}
    setCheckedPermisos(group.permisos || []); // Inicializa con los objetos de permiso del grupo
    setModalOpen(true);
  };

  // Checkbox permisos - Modificada para trabajar con objetos
  const handleCheckPermiso = (permisoObjectToToggle) => {
    setCheckedPermisos(prevCheckedPermisos => {
      const isAlreadyChecked = prevCheckedPermisos.some(
        p => p.id === permisoObjectToToggle.id
      );
      if (isAlreadyChecked) {
        // Si ya está marcado, se desmarca: filtrar para quitarlo
        return prevCheckedPermisos.filter(
          p => p.id !== permisoObjectToToggle.id
        );
      } else {
        // Si no está marcado, se marca: añadir el objeto de permiso completo
        // 'permisoObjectToToggle' es el objeto de 'allPermisos'
        return [...prevCheckedPermisos, permisoObjectToToggle];
      }
    });
  };

  // Guardar cambios de permisos - Modificada para enviar {id, nombre}
  const handleGuardarCambios = async () => {
    if (!selectedGroup) {
      console.error("No hay un grupo seleccionado para guardar cambios.");
      setModalMessage('Error: No se ha seleccionado ningún grupo.');
      setModalMessageOpen(true);
      return;
    }

    const permisosParaEnviar = checkedPermisos.map(p => ({
      id: p.id,
      nombre: p.nombre 
    }));

    try {
      await actualizarPermisosGrupo({
        grupo_id: selectedGroup.grupo, 
        permisos: permisosParaEnviar
      });
     
      if (user && user.group === selectedGroup.grupo) {
        setUser(prevUser => ({
          ...prevUser,
          permisos: permisosParaEnviar.map(p => p.nombre)
        }));
      }
      setModalMessage('¡Permisos actualizados correctamente!');
      setModalMessageOpen(true);
      setModalOpen(false);

      const [resGrupos, resPermisosConGrupos] = await Promise.all([
        obtenerGruposUsuariosPermisos(),
        obtenerPermisosConGrupos()
      ]);
      setGroups(resGrupos?.grupos || []);
      setPermisosDetalle(resPermisosConGrupos?.permisos || []);

    } catch (error) {
      console.error("Error al actualizar permisos del grupo:", error);
      const errorMessage = error.response?.data?.error || error.message || 'Ocurrió un error al actualizar los permisos.';
      setModalMessage(errorMessage);
      setModalMessageOpen(true);
    }
  };


  // Filtros de búsqueda (sin cambios)
  const filteredGroups = groups.filter(g =>
    g.grupo?.toLowerCase().includes(searchGroup.toLowerCase())
  );

  const filteredPermisos = allPermisos.filter(p =>
    p.nombre?.toLowerCase().includes(searchPermiso.toLowerCase()) // Añadido optional chaining por si 'nombre' no existe
  );

  const filteredPermisosDetalle = permisosDetalle.filter(p =>
    p.nombre?.toLowerCase().includes(searchPermisoTab.toLowerCase()) // Añadido optional chaining
  );

  const onClose = () => {
    setModalOpen(false);
  };

  const handleBackgroundClick = (e) => {
    if (e.target.classList.contains('modalx')) {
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
              {/* ... (Tabs y Búsqueda sin cambios) ... */}
              <h2 style={{ color: '#6b76a0', fontSize: 18, fontWeight: 'bold', marginBottom: 18 }}>Panel de administración</h2>
                  {/* Tabs */}
                  <div style={{ display: 'flex', gap: 0, marginBottom: 18 }}>
                    <button
                      className="tab-btn"
                      style={{
                        border: '1px solid #8f8f9c',
                        borderRadius: '8px 0 0 8px',
                        padding: '7px 28px 7px 18px',
                        background: tab === 'asignaciones' ? '#fff' : '#fff',
                        color: tab === 'asignaciones' ? '#6d28d9' : '#22223b',
                        fontWeight: 'bold',
                        fontSize: 16,
                        position: 'relative',
                        outline: 'none',
                        boxShadow: tab === 'asignaciones' ? '0 2px 0 0 #a191c5' : 'none',
                        borderBottom: tab === 'asignaciones' ? '3px solid #a191c5' : '1px solid #8f8f9c',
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
                        border: '1px solid #8f8f9c',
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
                        borderBottom: tab === 'permisos' ? '3px solid #a191c5' : '1px solid #8f8f9c',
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
                          height: 40,
                          padding: '8px 38px 8px 16px',
                          borderRadius: 24,
                          border: '1px solid #8f8f9c',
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
                          height: 40,
                          padding: '8px 38px 8px 16px',
                          borderRadius: 24,
                          border: '1px solid #8f8f9c',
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
                          <tr key={group.grupo} style={{ borderBottom: '1px solid #e5e7eb' }}>
                            <td style={{ padding: 12, fontWeight: 'bold' }}>{group.grupo}</td>
                            <td style={{ padding: 12 }}>
                              {group.usuarios.map((u, i) => (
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
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 8px' }}>
                                {group.permisos.map((permiso, i) => (
                                  <span
                                    key={`${group.grupo}-perm-${permiso.id}-${i}`} // Clave más única
                                    style={{
                                      background: '#ede9fe',
                                      color: '#6d28d9',
                                      borderRadius: 8,
                                      padding: '3px 10px',
                                      fontSize: 14,
                                      display: 'inline-block',
                                    }}
                                  >
                                    {permiso.nombre}
                                  </span>
                                ))}
                              </div>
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
                       {filteredPermisosDetalle.map((permiso) => (
                         <tr key={permiso.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                           <td style={{ padding: 12, fontWeight: 'bold' }}>{permiso.nombre}</td>
                           <td style={{ padding: 12, fontSize: 15 }}>{permiso.descripcion}</td>
                           <td style={{ padding: 12 }}>
                             <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 8px' }}>
                               {permiso.grupos.map((g, i) => (
                                 <span
                                   key={`${permiso.id}-group-${i}`} // Clave más única
                                   style={{
                                     background: '#ede9fe',
                                     color: '#6d28d9',
                                     borderRadius: 8,
                                     padding: '3px 10px',
                                     fontSize: 14,
                                     display: 'inline-block'
                                   }}
                                 >
                                   {g}
                                 </span>
                               ))}
                             </div>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                  )}
            </div>
          </div>
          {/* Modal de edición de permisos */}
          <div className={`modal modalx ${modalOpen ? 'modalx--visible' : ''}`} style={{ zIndex: 2000 }} onClick={handleBackgroundClick}>
            <div className="modal__container" style={{ maxWidth: 480, width: '95%' }}>
              <div className='modal__close'>
                <img src={imgCerrar} alt="Cerrar" onClick={onClose} />
              </div>
              <div className="modal__header" style={{ textAlign: 'center', marginBottom: 18 }}>
                <h2 className="modal__title" style={{ color: '#6b76a0', fontWeight: 'bold', fontSize: 18 }}>
                  Permisos: {selectedGroup?.grupo}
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
                    border: '1px solid #8f8f9c',
                    fontSize: 15,
                    marginBottom: 8
                  }}
                />
              </div>
              <div style={{ marginBottom: 12, color: '#333', fontSize: 15 }}>
                Seleccione los permisos que desea agregar al grupo
              </div>
              <div style={{
                border: '1px solid #8f8f9c',
                borderRadius: 24,
                padding: 18,
                maxHeight: 320,
                overflowY: 'auto',
                marginBottom: 18
              }}>
                {filteredPermisos.map((permiso) => ( // 'permiso' es un objeto {id, nombre, ...} de allPermisos
                  <div key={permiso.id} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                    <input
                      type="checkbox"
                      // --- MODIFICACIÓN AQUÍ ---
                      checked={checkedPermisos.some(checkedP => checkedP.id === permiso.id)}
                      onChange={() => handleCheckPermiso(permiso)} // Se pasa el objeto 'permiso' completo
                      // --- FIN DE MODIFICACIÓN ---
                      style={{ marginRight: 10, width: 18, height: 18 }}
                      id={`permiso-${permiso.id}`}
                    />
                    <label htmlFor={`permiso-${permiso.id}`} style={{ fontSize: 16, cursor: 'pointer' }}>{permiso.nombre}</label>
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
          {/* Modal de mensaje */}
          <ModalMessage
            isOpen={modalMessageOpen}
            onClose={() => setModalMessageOpen(false)}
            message={modalMessage}
            textBtn1="Aceptar"
            btn1={() => setModalMessageOpen(false)}
            disable={false} // Asumo que 'disable' es una prop booleana
          />
        </main>
      </div>
    </div>
  );
};

export default AdminPermisos;