import { useState, useEffect } from "react";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import ModalMessage from "../components/modalMessage";
import imgEdit from "../assets/images/editar.png";
import imgAdd from "../assets/images/add.png";
import imgDelete from "../assets/images/eliminar.png";
import { FaLink, FaShieldAlt, FaSearch, FaUsers } from "react-icons/fa";
import imgCerrar from "../assets/images/cerrar.png";
import {
  obtenerGruposPermisos,
  obtenerPermisos,
  obtenerPermisosConGrupos,
  actualizarPermisosGrupo,
  agregarGrupo,
  editarGrupo,
  eliminarGrupo,
} from "../api/adminPermisos";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/loading";
import "../css/adminPermisos.css";

const AdminPermisos = () => {
  const [tab, setTab] = useState("asignaciones");
  const [searchGroup, setSearchGroup] = useState("");
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalMessageOpen, setModalMessageOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modal permisos
  const [searchPermiso, setSearchPermiso] = useState("");
  const [allPermisos, setAllPermisos] = useState([]);
  const [checkedPermisos, setCheckedPermisos] = useState([]);
  const { user, setUser } = useAuth();

  // Permisos tab
  const [searchPermisoTab, setSearchPermisoTab] = useState("");
  const [permisosDetalle, setPermisosDetalle] = useState([]);

  const [groupTabSearch, setGroupTabSearch] = useState("");
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [groupModalMode, setGroupModalMode] = useState("add");
  const [groupForm, setGroupForm] = useState({ nombre: "", descripcion: "" });
  const [groupToDelete, setGroupToDelete] = useState(null);
  const [confirmGroupModalOpen, setConfirmGroupModalOpen] = useState(false);
  const [confirmDeleteModalOpen, setConfirmDeleteModalOpen] = useState(false);

  // Cargar datos al iniciar
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [gruposRes, permisosRes, permisosConGruposRes] =
          await Promise.all([
            obtenerGruposPermisos(),
            obtenerPermisos(),
            obtenerPermisosConGrupos(),
          ]);

        setGroups(gruposRes?.grupos || []);
        setAllPermisos(permisosRes?.permisos || []);
        setPermisosDetalle(permisosConGruposRes?.permisos || []);
      } catch (error) {
        console.error("Error al cargar datos:", error);
        setModalMessage(
          "Error al cargar los datos. Por favor, intente nuevamente."
        );
        setModalMessageOpen(true);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  // Abrir modal de edición de permisos
  const handleEditPermisos = (group) => {
    setSelectedGroup(group);
    setCheckedPermisos(group.permisos || []);
    setModalOpen(true);
  };

  // Guardar cambios de permisos
  const handleGuardarCambios = async () => {
    setConfirmModalOpen(false);
    setLoading(true);

    if (!selectedGroup) {
      console.error("No hay un grupo seleccionado para guardar cambios.");
      setModalMessage("Error: No se ha seleccionado ningún grupo.");
      setModalMessageOpen(true);
      return;
    }

    const permisosParaEnviar = checkedPermisos.map((p) => ({
      id: p.id,
      nombre: p.nombre,
    }));

    try {
      await actualizarPermisosGrupo({
        grupo_id: selectedGroup.id,
        permisos: permisosParaEnviar,
      });

      // Actualizar permisos en el contexto de usuario si es necesario
      if (user && user.groupId === selectedGroup.id) {
        setUser((prevUser) => ({
          ...prevUser,
          permisos: permisosParaEnviar.map((p) => p.nombre),
        }));
      }

      setModalMessage("¡Permisos actualizados correctamente!");
      setModalMessageOpen(true);
      setModalOpen(false);

      // Refrescar datos
      const [gruposRes, permisosConGruposRes] = await Promise.all([
        obtenerGruposPermisos(),
        obtenerPermisosConGrupos(),
      ]);
      setGroups(gruposRes?.grupos || []);
      setPermisosDetalle(permisosConGruposRes?.permisos || []);
    } catch (error) {
      console.error("Error al actualizar permisos del grupo:", error);
      const errorMessage =
        error.response?.data?.error ||
        error.message ||
        "Ocurrió un error al actualizar los permisos.";
      setModalMessage(errorMessage);
      setModalMessageOpen(true);
    }
    setLoading(false);
  };

  // Checkbox permisos
  const handleCheckPermiso = (permisoObjectToToggle) => {
    setCheckedPermisos((prevCheckedPermisos) => {
      const isAlreadyChecked = prevCheckedPermisos.some(
        (p) => p.id === permisoObjectToToggle.id
      );
      if (isAlreadyChecked) {
        return prevCheckedPermisos.filter(
          (p) => p.id !== permisoObjectToToggle.id
        );
      } else {
        return [...prevCheckedPermisos, permisoObjectToToggle];
      }
    });
  };

  // Filtrado para la pestaña de grupos
  const filteredGroupsTab = groups.filter((g) =>
    g.nombre?.toLowerCase().includes(groupTabSearch.toLowerCase())
  );

  // Filtros de búsqueda
  const filteredGroups = groups.filter((g) =>
    g.nombre?.toLowerCase().includes(searchGroup.toLowerCase())
  );

  const filteredPermisos = allPermisos.filter((p) =>
    p.nombre?.toLowerCase().includes(searchPermiso.toLowerCase())
  );

  const filteredPermisosDetalle = permisosDetalle.filter((p) =>
    p.nombre?.toLowerCase().includes(searchPermisoTab.toLowerCase())
  );

  const onClose = () => {
    setModalOpen(false);
  };

  const handleBackgroundClick = (e) => {
    if (e.target.classList.contains("modalx")) {
      onClose();
    }
  };

  // Renderizado del contenido de las pestañas
  const renderVariablesContent = () => {
    if (tab === "asignaciones") {
      return (
        <table className="adminpermisos__table">
          <thead>
            <tr>
              <th>Grupo</th>
              <th>Permisos</th>
            </tr>
          </thead>
          <tbody>
            {filteredGroups.map((group) => (
              <tr key={group.id} className="adminpermisos__table-row">
                <td className="adminpermisos__table-cell adminpermisos__table-cell--bold">
                  {group.nombre}
                </td>
                <td className="adminpermisos__table-cell">
                  <span
                    className="adminpermisos__edit-icon"
                    onClick={() => handleEditPermisos(group)}
                  >
                    <img
                      src={imgEdit}
                      alt="Editar"
                      className="adminpermisos__img-edit"
                    />
                  </span>
                  <div className="adminpermisos__permisos-list">
                    {group.permisos.map((permiso, i) => (
                      <span key={i} className="adminpermisos__permiso-label">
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
    if (tab === "permisos") {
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
                <td className="adminpermisos__table-cell adminpermisos__table-cell--bold">
                  {permiso.nombre}
                </td>
                <td className="adminpermisos__table-cell adminpermisos__table-cell--desc">
                  {permiso.descripcion}
                </td>
                <td className="adminpermisos__table-cell">
                  <div className="adminpermisos__permisos-list">
                    {permiso.grupos.map((g, i) => (
                      <span key={i} className="adminpermisos__permiso-label">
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

  // Funciones para manejo de grupos
  const openAddGroupModal = () => {
    setGroupForm({ nombre: "", descripcion: "" });
    setGroupModalMode("add");
    setGroupModalOpen(true);
  };

  const openEditGroupModal = (group) => {
    setGroupForm({
      nombre: group.nombre,
      descripcion: group.descripcion || "",
    });
    setSelectedGroup(group);
    setGroupModalMode("edit");
    setGroupModalOpen(true);
  };

  const openDeleteGroupModal = (group) => {
    setGroupToDelete(group);
    setConfirmDeleteModalOpen(true);
  };

  const handleGroupModalSubmit = () => {
    setGroupModalOpen(false);
    setConfirmGroupModalOpen(true);
  };

  const handleConfirmGroupModal = async () => {
    setConfirmGroupModalOpen(false);
    setLoading(true);
    try {
      if (groupModalMode === "add") {
        await agregarGrupo({
          nombre: groupForm.nombre,
          descripcion: groupForm.descripcion,
        });
      } else {
        await editarGrupo({
          id: selectedGroup.id,
          nombre: groupForm.nombre,
          descripcion: groupForm.descripcion,
        });
      }
      const gruposRes = await obtenerGruposPermisos();
      setGroups(gruposRes?.grupos || []);
      setModalMessage(
        groupModalMode === "add" ? "¡Grupo agregado!" : "¡Grupo editado!"
      );
      setModalMessageOpen(true);
    } catch (error) {
      setModalMessage(
        "Error al guardar el grupo: " +
          (error.message || "Ocurrió un error al guardar el grupo.")
      );
      console.error("Error al guardar el grupo:", error);
      setModalMessageOpen(true);
    }
    setLoading(false);
  };

  const handleConfirmDeleteGroup = async () => {
    setConfirmDeleteModalOpen(false);
    setLoading(true);

    try {
      await eliminarGrupo({ id: groupToDelete.id });

      // Actualizar el estado de grupos
      const nuevosGrupos = groups.filter((g) => g.id !== groupToDelete.id);
      setGroups(nuevosGrupos);

      // Actualizar el estado de permisosDetalle
      const nuevosPermisos = permisosDetalle.map((permiso) => ({
        ...permiso,
        grupos: permiso.grupos.filter((g) => g !== groupToDelete.nombre),
      }));
      setPermisosDetalle(nuevosPermisos);

      setModalMessage("¡Grupo eliminado correctamente!");
      setModalMessageOpen(true);
    } catch (error) {
      setModalMessage(
        "Error al eliminar el grupo: " +
          (error.message || "Ocurrió un error al eliminar el grupo.")
      );
      console.error("Error al eliminar el grupo:", error);
      setModalMessageOpen(true);
    }
    setLoading(false);
  };

  // Renderizado de la pestaña de grupos
  const renderGroupsTab = () => (
    <div>
      <div
        className="adminpermisos__tabs-header"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
          <div
            className="adminpermisos__searchbar"
            style={{ width: 270, marginBottom: 0 }}
          >
            <input
              type="text"
              placeholder="Buscar Grupo"
              value={groupTabSearch}
              onChange={(e) => setGroupTabSearch(e.target.value)}
              className="adminpermisos__input-search"
            />
            <FaSearch className="adminpermisos__search-icon" />
          </div>
        </div>
        <button
          className="adminpermisos__add-group-btn"
          onClick={openAddGroupModal}
        >
          <img src={imgAdd} alt="Agregar" style={{ width: 20, height: 20 }} />
          Agregar grupo
        </button>
      </div>
      <div className="adminpermisos__table-container">
        <table className="adminpermisos__table">
          <thead>
            <tr>
              <th>Grupo</th>
              <th>Descripción</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredGroupsTab.map((group) => (
              <tr key={group.id}>
                <td>{group.nombre}</td>
                <td>{group.descripcion}</td>
                <td>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 18 }}
                  >
                    <span
                      className="adminpermisos__edit-icon"
                      style={{ cursor: "pointer", verticalAlign: "middle" }}
                      onClick={() => openEditGroupModal(group)}
                    >
                      <img
                        src={imgEdit}
                        alt="Editar"
                        style={{ width: 20, height: 20 }}
                      />
                    </span>
                    <span
                      className="adminpermisos__delete-icon"
                      style={{ cursor: "pointer", verticalAlign: "middle" }}
                      onClick={() => openDeleteGroupModal(group)}
                    >
                      <img
                        src={imgDelete}
                        alt="Eliminar"
                        style={{ width: 20, height: 20 }}
                      />
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const closeGroupModal = () => {
    setGroupModalOpen(false);
    setGroupForm({ nombre: "", descripcion: "" });
    setSelectedGroup(null);
  };

  const handleGroupModalBackgroundClick = (e) => {
    if (e.target.classList.contains("modal")) {
      closeGroupModal();
    }
  };

  return (
    <div className="app-container">
      <Header />
      <div className="main-container">
        <Sidebar />
        <main className="main-content">
          <div className="content_base">
            <div style={{ width: "100%" }}>
              <h2 className="permits__title">Panel de administración</h2>
              {/* Tabs */}
              <div className="adminpermisos__tabs">
                <button
                  className={`tab-btn adminpermisos__tab-btn ${
                    tab === "asignaciones" ? "active" : ""
                  }`}
                  onClick={() => setTab("asignaciones")}
                >
                  <FaLink className="adminpermisos__tab-icon" />
                  Asignaciones
                </button>
                <button
                  className={`tab-btn adminpermisos__tab-btn ${
                    tab === "grupo" ? "active" : ""
                  }`}
                  onClick={() => setTab("grupo")}
                >
                  <FaUsers className="adminpermisos__tab-icon" />
                  Grupos
                </button>
                <button
                  className={`tab-btn adminpermisos__tab-btn ${
                    tab === "permisos" ? "active" : ""
                  }`}
                  onClick={() => setTab("permisos")}
                >
                  <FaShieldAlt className="adminpermisos__tab-icon" />
                  Permisos
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center items-center h-40">
                  <LoadingSpinner />
                </div>
              ) : (
                <>
                  {tab === "asignaciones" && (
                    <>
                      <div className="adminpermisos__searchbar">
                        <input
                          type="text"
                          placeholder="Buscar grupo"
                          value={searchGroup}
                          onChange={(e) => setSearchGroup(e.target.value)}
                          className="adminpermisos__input-search"
                        />
                        <FaSearch className="adminpermisos__search-icon" />
                      </div>
                      <div className="adminpermisos__table-container">
                        {renderVariablesContent()}
                      </div>
                    </>
                  )}
                  {tab === "grupo" && renderGroupsTab()}
                  {tab === "permisos" && (
                    <>
                      <div className="adminpermisos__searchbar">
                        <input
                          type="text"
                          placeholder="Buscar permiso"
                          value={searchPermisoTab}
                          onChange={(e) => setSearchPermisoTab(e.target.value)}
                          className="adminpermisos__input-search"
                        />
                        <FaSearch className="adminpermisos__search-icon" />
                      </div>
                      <div className="adminpermisos__table-container">
                        {renderVariablesContent()}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Modal de edición de permisos */}
          <div
            className={`modal modalx ${modalOpen ? "modalx--visible" : ""}`}
            style={{ zIndex: 2000 }}
            onClick={handleBackgroundClick}
          >
            <div className="modal__container adminpermisos__modal-container">
              <div className="modal__close">
                <img src={imgCerrar} alt="Cerrar" onClick={onClose} />
              </div>
              <div className="modal__header adminpermisos__modal-header">
                <h2 className="modal__title adminpermisos__modal-title">
                  Permisos: {selectedGroup?.nombre}
                </h2>
              </div>
              <div className="adminpermisos__modal-search">
                <input
                  type="text"
                  placeholder="Buscar permiso"
                  value={searchPermiso}
                  onChange={(e) => setSearchPermiso(e.target.value)}
                  className="adminpermisos__modal-input-search"
                />
                <FaSearch className="adminpermisos__search-icon" />
              </div>
              <div className="adminpermisos__modal-desc">
                Seleccione los permisos que desea agregar al grupo
              </div>
              <div className="adminpermisos__modal-list">
                {filteredPermisos.map((permiso) => (
                  <div
                    key={permiso.id}
                    className="adminpermisos__modal-list-item"
                  >
                    <input
                      type="checkbox"
                      checked={checkedPermisos.some(
                        (checkedP) => checkedP.id === permiso.id
                      )}
                      onChange={() => handleCheckPermiso(permiso)}
                      className="adminpermisos__checkbox"
                      id={`permiso-${permiso.id}`}
                    />
                    <label
                      htmlFor={`permiso-${permiso.id}`}
                      className="adminpermisos__checkbox-label"
                    >
                      {permiso.nombre}
                    </label>
                  </div>
                ))}
              </div>
              <div className="adminpermisos__modal-actions">
                <button
                  className="permits__button"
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

          {/* Modal Agregar/Editar Grupo */}
          <div
            className={`modal modalx ${
              groupModalOpen ? "modalx--visible" : ""
            }`}
            style={{ zIndex: 2000 }}
            onClick={handleGroupModalBackgroundClick}
          >
            <div className="modal__container adminpermisos__modal-container">
              <div className="modal__close">
                <img src={imgCerrar} alt="Cerrar" onClick={closeGroupModal} />
              </div>
              <div className="modal__header adminpermisos__modal-header">
                <h2 className="modal__title adminpermisos__modal-title">
                  {groupModalMode === "add" ? "Agregar Grupo" : "Editar Grupo"}
                </h2>
              </div>
              <div className="adminpermisos__modal-form">
                <label className="text-[15px] font-bold">Nombre</label>
                <input
                  type="text"
                  value={groupForm.nombre}
                  onChange={(e) =>
                    setGroupForm({ ...groupForm, nombre: e.target.value })
                  }
                  className="adminpermisos__modal-input-text"
                />
                <br />
                <br />
                <label className="text-[15px] font-bold">Descripción</label>
                <textarea
                  value={groupForm.descripcion}
                  onChange={(e) =>
                    setGroupForm({ ...groupForm, descripcion: e.target.value })
                  }
                  className="adminpermisos__modal-input-text"
                  style={{ minHeight: 90 }}
                />
              </div>
              <div className="adminpermisos__modal-actions">
                <button
                  className="permits__button"
                  onClick={handleGroupModalSubmit}
                >
                  {groupModalMode === "add" ? "Agregar" : "Guardar"}
                </button>
              </div>
            </div>
          </div>

          {/* Modal Confirmación Agregar/Editar Grupo */}
          <ModalMessage
            isOpen={confirmGroupModalOpen}
            onClose={() => setConfirmGroupModalOpen(false)}
            message={`¿Seguro que deseas ${
              groupModalMode === "add" ? "agregar" : "editar"
            } este grupo?`}
            textBtn1="Continuar"
            textBtn2="Cancelar"
            btn1={handleConfirmGroupModal}
            btn2={() => setConfirmGroupModalOpen(false)}
            disable={loading}
          />

          {/* Modal Confirmación Eliminar Grupo */}
          <ModalMessage
            isOpen={confirmDeleteModalOpen}
            onClose={() => setConfirmDeleteModalOpen(false)}
            message="¿Seguro que deseas eliminar este grupo?"
            textBtn1="Eliminar"
            textBtn2="Cancelar"
            btn1={handleConfirmDeleteGroup}
            btn2={() => setConfirmDeleteModalOpen(false)}
            disable={loading}
          />
        </main>
      </div>
    </div>
  );
};

export default AdminPermisos;
