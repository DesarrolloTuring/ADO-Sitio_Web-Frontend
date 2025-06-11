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
import LoadingSpinner from '../components/loading';
import '../css/adminPermisos.css';

const AdminPermisos = () => {
  const [tab, setTab] = useState('asignaciones');
  const [searchGroup, setSearchGroup] = useState('');
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalMessageOpen, setModalMessageOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modal permisos
  const [searchPermiso, setSearchPermiso] = useState('');
  const [allPermisos, setAllPermisos] = useState([]);
  const [checkedPermisos, setCheckedPermisos] = useState([]);
  const { user, setUser } = useAuth();

  // Permisos tab
  const [searchPermisoTab, setSearchPermisoTab] = useState('');
  const [permisosDetalle, setPermisosDetalle] = useState([]);

  // Cargar datos al iniciar
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([
        obtenerGruposUsuariosPermisos().then(res => setGroups(res?.grupos || [])),
        obtenerPermisos().then(res => setAllPermisos(res?.permisos || [])),
        obtenerPermisosConGrupos().then(res => setPermisosDetalle(res?.permisos || [])),
      ]);
      setLoading(false);
    };
    fetchData();
  }, []);

  // Abrir modal de edición de permisos
  const handleEditPermisos = (group) => {
    setSelectedGroup(group);
    // Asumimos que group.permisos es un array de objetos {id, nombre, ...}
    setCheckedPermisos(group.permisos || []); // Inicializa con los objetos de permiso del grupo
    setModalOpen(true);
  };

  // Guardar cambios de permisos - Modificada para enviar {id, nombre}
  const handleGuardarCambios = async () => {
    setConfirmModalOpen(false);
    setLoading(true);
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
      //cambiat a que si si selectedGroup.grupo se encuetra dentro del array de grupos del usuario, se actualicen los permisos del usuario

      if (user && Array.isArray(user.groups) && user.groups.includes(selectedGroup.grupo)) {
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
    setLoading(false);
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

  // Filtros de búsqueda
  const filteredGroups = groups.filter(g =>
    g.grupo?.toLowerCase().includes(searchGroup.toLowerCase())
  );

  const filteredPermisos = allPermisos.filter(p =>
    p.nombre?.toLowerCase().includes(searchPermiso.toLowerCase())
  );

  const filteredPermisosDetalle = permisosDetalle.filter(p =>
    p.nombre?.toLowerCase().includes(searchPermisoTab.toLowerCase())
  );

  const onClose = () => {
    setModalOpen(false);
  };

  const handleBackgroundClick = (e) => {
    if (e.target.classList.contains('modalx')) {
      onClose();
    }
  };

  const renderVariablesContent = () => {
    if (tab === 'asignaciones') {
      return (
        <table className="adminpermisos__table">
          <thead>
            <tr>
              <th>Grupo</th>
              <th>Usuarios</th>
              <th>Permisos</th>
            </tr>
          </thead>
          <tbody>
            {filteredGroups.map(group => (
              <tr key={group.grupo} className="adminpermisos__table-row">
                <td className="adminpermisos__table-cell adminpermisos__table-cell--bold">{group.grupo}</td>
                <td className="adminpermisos__table-cell">
                  {group.usuarios.map((u, i) => (
                    <div key={i} className="adminpermisos__usuario-label">{u}</div>
                  ))}
                </td>
                <td className="adminpermisos__table-cell">
                  <span
                    className="adminpermisos__edit-icon"
                    onClick={() => handleEditPermisos(group)}
                  >
                    <img src={imgEdit} alt="Editar" className="adminpermisos__img-edit" />
                  </span>
                  <div className="adminpermisos__permisos-list">
                    {group.permisos.map((permiso, i) => (
                      <span
                        key={i}
                        className="adminpermisos__permiso-label"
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
      );
    }
    if (tab === 'permisos') {
      return (
        <table className="adminpermisos__table">
          <thead>
            <tr>
              <th>Permiso</th>
              <th>Descripción</th>
              <th>Grupos</th>
            </tr>
          </thead>
          <tbody>
            {filteredPermisosDetalle.map((permiso) => (
              <tr key={permiso.id} className="adminpermisos__table-row">
                <td className="adminpermisos__table-cell adminpermisos__table-cell--bold">{permiso.nombre}</td>
                <td className="adminpermisos__table-cell adminpermisos__table-cell--desc">{permiso.descripcion}</td>
                <td className="adminpermisos__table-cell">
                  <div className="adminpermisos__permisos-list">
                    {permiso.grupos.map((g, i) => (
                      <span
                        key={i}
                        className="adminpermisos__permiso-label"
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
      );
    }
    return null;
  };

  return (
    <div className="app-container">
      <Header />
      <div className="main-container">
        <Sidebar />
        <main className="main-content">
          <div className="content_base">
            <div style={{ width: '100%' }}>
              <h2 className="permits__title">Panel de administración</h2>
              {/* Tabs */}
              <div className="adminpermisos__tabs">
                <button
                  className={`tab-btn adminpermisos__tab-btn ${tab === 'asignaciones' ? 'active' : ''}`}
                  onClick={() => setTab('asignaciones')}
                >
                  <FaLink className="adminpermisos__tab-icon" />
                  Asignaciones
                </button>
                <button
                  className={`tab-btn adminpermisos__tab-btn ${tab === 'permisos' ? 'active' : ''}`}
                  onClick={() => setTab('permisos')}
                >
                  <FaShieldAlt className="adminpermisos__tab-icon" />
                  Permisos
                </button>
              </div>
              {/* Barra de búsqueda */}
              {tab === 'asignaciones' && (
                <div className="adminpermisos__searchbar">
                  <input
                    type="text"
                    placeholder="Buscar grupo"
                    value={searchGroup}
                    onChange={e => setSearchGroup(e.target.value)}
                    className="adminpermisos__input-search"
                  />
                  <FaSearch className="adminpermisos__search-icon" />
                </div>
              )}
              {tab === 'permisos' && (
                <div className="adminpermisos__searchbar">
                  <input
                    type="text"
                    placeholder="Buscar permiso"
                    value={searchPermisoTab}
                    onChange={e => setSearchPermisoTab(e.target.value)}
                    className="adminpermisos__input-search"
                  />
                  <FaSearch className="adminpermisos__search-icon" />
                </div>
              )}
              {loading ? (
                <div className="flex justify-center items-center h-40">
                  <LoadingSpinner />
                </div>
              ) : (
                renderVariablesContent()
              )}
            </div>
          </div>
          {/* Modal de edición de permisos */}
          <div className={`modal modalx ${modalOpen ? 'modalx--visible' : ''}`} style={{ zIndex: 2000 }} onClick={handleBackgroundClick}>
            <div className="modal__container adminpermisos__modal-container">
              <div className='modal__close'>
                <img src={imgCerrar} alt="Cerrar" onClick={onClose} />
              </div>
              <div className="modal__header adminpermisos__modal-header">
                <h2 className="modal__title adminpermisos__modal-title">
                  Permisos: {selectedGroup?.grupo}
                </h2>
              </div>
              <div className="adminpermisos__modal-search">
                <input
                  type="text"
                  placeholder="Buscar permiso"
                  value={searchPermiso}
                  onChange={e => setSearchPermiso(e.target.value)}
                  className="adminpermisos__modal-input-search"
                />
                <FaSearch className="adminpermisos__search-icon" />
              </div>
              <div className="adminpermisos__modal-desc">
                Seleccione los permisos que desea agregar al grupo
              </div>
              <div className="adminpermisos__modal-list">
                {filteredPermisos.map((permiso) => ( // 'permiso' es un objeto {id, nombre, ...} de allPermiso
                  <div key={permiso.id} className="adminpermisos__modal-list-item">
                    <input
                      type="checkbox"
                      checked={checkedPermisos.some(checkedP => checkedP.id === permiso.id)}
                      onChange={() => handleCheckPermiso(permiso)} // Se pasa el objeto 'permiso' completo
                      className="adminpermisos__checkbox"
                      id={`permiso-${permiso.id}`}
                    />
                    <label htmlFor={`permiso-${permiso.id}`} className="adminpermisos__checkbox-label">{permiso.nombre}</label>
                  </div>
                ))}
              </div>
              <div className="adminpermisos__modal-actions">
                <button
                  className="sync__button"
                  onClick={() => {
                    setConfirmModalOpen(true);
                    onClose();
                  }}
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
            disable={false}
          />
          {/* Modal de confirmación */}
          <ModalMessage
            isOpen={confirmModalOpen}
            onClose={() => setConfirmModalOpen(false)}
            message="Presiona <strong>Continuar</strong> para confirmar que deseas guardar los cambios"
            textBtn1="Continuar"
            textBtn2="Cancelar"
            btn1={handleGuardarCambios}
            btn2={() => setConfirmModalOpen(false)}
            disable={loading}
          />
        </main>
      </div>
    </div>
  );
};

export default AdminPermisos;