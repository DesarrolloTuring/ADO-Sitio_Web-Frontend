import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import ModalMessage from "../components/modalMessage";
import LoadingSpinner from "../components/loading";
import {
  FiUsers,
  FiShield,
  FiLink,
  FiEdit3,
  FiTrash2,
  FiPlus,
  FiSearch,
  FiUserCheck,
  FiX,
  FiDatabase,
} from "react-icons/fi";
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
import { TabButton } from "../components/TabButton";

const Card = ({ children, className = "", icon: Icon, title, subtitle }) => (
  <div
    className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`}
  >
    {(title || Icon) && (
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
        {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
        <div>
          {title && (
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          )}
          {subtitle && (
            <p className="text-sm text-gray-500">{subtitle}</p>
          )}
        </div>
      </div>
    )}
    {children}
  </div>
);

const AdminPermisos = () => {
  const [tab, setTab] = useState("asignaciones");
  const [searchGroup, setSearchGroup] = useState("");
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalMessageOpen, setModalMessageOpen] = useState(false);
  const [modalMessageType, setModalMessageType] = useState("info");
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

  // Estados para la pestaña de tablas
  const [tablesSearch, setTablesSearch] = useState("");
  const [groupsWithCargaManual, setGroupsWithCargaManual] = useState([]);
  const [availableTables, setAvailableTables] = useState([
    { id: 1, name: "Tableros Proy" },
    { id: 2, name: "Fiscal Corporativo" },
    { id: 3, name: "Otros tableros" },
    { id: 4, name: "Inversiones y financiamiento" },
    { id: 5, name: "Contraloría" },
    { id: 6, name: "Abastecimientos" },
  ]);
  const [tablePermissions, setTablePermissions] = useState({});
  const [confirmTablesModalOpen, setConfirmTablesModalOpen] = useState(false);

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
        setModalMessageType("error");
        setModalMessageOpen(true);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  // Filtrar grupos con permiso Carga_Manual
  useEffect(() => {
    const groupsWithPermission = groups.filter(group => 
      group.permisos && group.permisos.some(permiso => permiso.nombre === 'Carga_Manual')
    );
    setGroupsWithCargaManual(groupsWithPermission);
    
    // Inicializar permisos de tabla
    const initialPermissions = {};
    groupsWithPermission.forEach(group => {
      initialPermissions[group.id] = {};
      availableTables.forEach(table => {
        initialPermissions[group.id][table.id] = false;
      });
    });
    setTablePermissions(initialPermissions);
  }, [groups, availableTables]);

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
      setModalMessageType("error");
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
      setModalMessageType("success");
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
      setModalMessageType("error");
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
  const filteredGroups = React.useMemo(
    () =>
      groups.filter((g) =>
        g.nombre?.toLowerCase().includes(searchGroup.toLowerCase())
      ),
    [groups, searchGroup]
  );

  const filteredPermisos = React.useMemo(
    () =>
      allPermisos.filter((p) =>
        p.nombre?.toLowerCase().includes(searchPermiso.toLowerCase())
      ),
    [allPermisos, searchPermiso]
  );

  const filteredPermisosDetalle = React.useMemo(
    () =>
      permisosDetalle.filter((p) =>
        p.nombre?.toLowerCase().includes(searchPermisoTab.toLowerCase())
      ),
    [permisosDetalle, searchPermisoTab]
  );

  const onClose = () => {
    setModalOpen(false);
  };

  const handleBackgroundClick = (e) => {
    if (e.target.classList.contains("modal-backdrop")) {
      onClose();
    }
  };

  // Renderizado del contenido de las pestañas de permisos
  const renderVariablesContent = () => {
    return (
      <div className="overflow-hidden border border-gray-200 rounded-lg">
        <div className="overflow-x-auto max-h-96">
          <table className="w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Permiso
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descripción
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grupos
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPermisosDetalle.map((permiso) => (
                <motion.tr
                  key={permiso.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {permiso.nombre}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-700">
                      {permiso.descripcion}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-3">
                      {permiso.grupos.map((grupo, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                        >
                          {grupo}
                        </span>
                      ))}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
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
      setModalMessageType("success");
      setModalMessageOpen(true);
    } catch (error) {
      setModalMessage(
        "Error al guardar el grupo: " +
          (error.message || "Ocurrió un error al guardar el grupo.")
      );
      setModalMessageType("error");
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
      setModalMessageType("success");
      setModalMessageOpen(true);
    } catch (error) {
      setModalMessage(
        "Error al eliminar el grupo: " +
          (error.message || "Ocurrió un error al eliminar el grupo.")
      );
      setModalMessageType("error");
      console.error("Error al eliminar el grupo:", error);
      setModalMessageOpen(true);
    }
    setLoading(false);
  };

  const closeGroupModal = () => {
    setGroupModalOpen(false);
    setGroupForm({ nombre: "", descripcion: "" });
    setSelectedGroup(null);
  };

  const handleGroupModalBackgroundClick = (e) => {
    if (e.target.classList.contains("modal-backdrop")) {
      closeGroupModal();
    }
  };

  // Usar useCallback para los handlers de búsqueda
  const handleSearchGroupChange = useCallback((e) => {
    setSearchGroup(e.target.value);
  }, []);

  const handleGroupTabSearchChange = useCallback((e) => {
    setGroupTabSearch(e.target.value);
  }, []);

  const handleSearchPermisoChange = useCallback((e) => {
    setSearchPermiso(e.target.value);
  }, []);

  const handleSearchPermisoTabChange = useCallback((e) => {
    setSearchPermisoTab(e.target.value);
  }, []);

  const handleTablesSearchChange = useCallback((e) => {
    setTablesSearch(e.target.value);
  }, []);

  // Función para manejar cambios en permisos de tabla
  const handleTablePermissionChange = (groupId, tableId) => {
    setTablePermissions(prev => ({
      ...prev,
      [groupId]: {
        ...prev[groupId],
        [tableId]: !prev[groupId]?.[tableId]
      }
    }));
  };

  // Función para guardar configuración de tablas
  const handleSaveTablesConfiguration = () => {
    setConfirmTablesModalOpen(true);
  };

  const handleConfirmTablesConfiguration = () => {
    setConfirmTablesModalOpen(false);
    setModalMessageType("success");
    setModalMessage("¡Configuración de tablas guardada correctamente!");
    setModalMessageOpen(true);
  };

  return (
    <div className="app-container bg-gray-50 min-h-screen">
      <Header />
      <div className="main-container flex">
        <Sidebar />
        <main className="main-content p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Panel de Administración
              </h1>
              <p className="text-gray-600">
                Gestiona usuarios, grupos y permisos del sistema
              </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-8">
              <TabButton
                active={tab === "asignaciones"}
                onClick={() => setTab("asignaciones")}
                icon={FiLink}
              >
                Asignaciones
              </TabButton>
              <TabButton
                active={tab === "tablas"}
                onClick={() => setTab("tablas")}
                icon={FiDatabase}
              >
                Carga manual
              </TabButton>
              <TabButton
                active={tab === "grupo"}
                onClick={() => setTab("grupo")}
                icon={FiUsers}
              >
                Grupos
              </TabButton>
              <TabButton
                active={tab === "permisos"}
                onClick={() => setTab("permisos")}
                icon={FiShield}
              >
                Permisos
              </TabButton>
            </div>

            {loading ? (
              <Card>
                <div className="flex justify-center py-12">
                  <LoadingSpinner />
                </div>
              </Card>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {tab === "asignaciones" && (
                    <Card
                      title="Asignaciones de Permisos"
                      subtitle="Gestiona los permisos asignados a cada grupo"
                      icon={FiUserCheck}
                    >
                      {/* Search Bar */}
                      <div className="relative mb-6">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Buscar grupo..."
                          value={searchGroup}
                          onChange={handleSearchGroupChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                          autoComplete="off"
                        />
                      </div>

                      {/* Groups Table */}
                      <div className="overflow-hidden border border-gray-200 rounded-lg">
                        <div className="overflow-x-auto max-h-96">
                          <table className="w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Grupo
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Permisos Asignados
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Acciones
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {filteredGroups.map((group) => (
                                <motion.tr
                                  key={group.id}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="hover:bg-gray-50 transition-colors duration-200"
                                >
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">
                                      {group.nombre}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-3">
                                      {(group.permisos || []).map((permiso, i) => (
                                        <span
                                          key={i}
                                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ede9fe] text-[#6d28d9]"
                                        >
                                          {permiso.nombre}
                                        </span>
                                      ))}
                                      {(!group.permisos || group.permisos.length === 0) && (
                                        <span className="text-sm text-gray-400">
                                          Sin permisos asignados
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap align-top">
                                    <button
                                      onClick={() => handleEditPermisos(group)}
                                      className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-100 rounded-md transition-colors duration-200"
                                    >
                                      <FiEdit3 className="w-4 h-4" />
                                      Gestionar permisos
                                    </button>
                                  </td>
                                </motion.tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </Card>
                  )}

                  {tab === "tablas" && (
                    <Card
                      title="Tablas Permitidas para Carga Manual"
                      subtitle="Gestiona qué tablas pueden acceder los grupos con permiso de Carga_Manual"
                      icon={FiDatabase}
                    >
                      {/* Search Bar */}
                      <div className="relative mb-6">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Buscar tabla..."
                          value={tablesSearch}
                          onChange={handleTablesSearchChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                          autoComplete="off"
                        />
                      </div>

                      {groupsWithCargaManual.length === 0 ? (
                        <div className="text-center py-12">
                          <FiDatabase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-500">
                            No hay grupos con el permiso de Carga_Manual
                          </p>
                        </div>
                      ) : (
                        <div className="overflow-hidden border border-gray-200 rounded-lg">
                          <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 z-10">
                                    Grupo
                                  </th>
                                  {availableTables
                                    .filter(table => 
                                      table.name.toLowerCase().includes(tablesSearch.toLowerCase())
                                    )
                                    .map((table) => (
                                    <th
                                      key={table.id}
                                      className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[120px]"
                                    >
                                      <span className="font-semibold">{table.name}</span>
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {groupsWithCargaManual.map((group) => (
                                  <motion.tr
                                    key={group.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="hover:bg-gray-50 transition-colors duration-200"
                                  >
                                    <td className="px-6 py-4 whitespace-nowrap sticky left-0 bg-white z-10 border-r border-gray-200">
                                      <div className="text-sm font-medium text-gray-900">
                                        {group.nombre}
                                      </div>
                                    </td>
                                    {availableTables
                                      .filter(table => 
                                        table.name.toLowerCase().includes(tablesSearch.toLowerCase())
                                      )
                                      .map((table) => (
                                      <td
                                        key={table.id}
                                        className="px-4 py-4 text-center"
                                      >
                                        <label className="inline-flex items-center cursor-pointer">
                                          <input
                                            type="checkbox"
                                            checked={tablePermissions[group.id]?.[table.id] || false}
                                            onChange={() => handleTablePermissionChange(group.id, table.id)}
                                            className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
                                          />
                                        </label>
                                      </td>
                                    ))}
                                  </motion.tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Botón para guardar cambios */}
                      {groupsWithCargaManual.length > 0 && (
                        <div className="mt-6 flex justify-end">
                          <button
                            onClick={handleSaveTablesConfiguration}
                            className="px-6 py-3 bg-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                          >
                            Guardar
                          </button>
                        </div>
                      )}
                    </Card>
                  )}

                  {tab === "grupo" && (
                    <Card
                      title="Gestión de Grupos"
                      subtitle="Crea, edita y elimina grupos de usuarios"
                      icon={FiUsers}
                    >
                      {/* Search and Add Button */}
                      <div className="flex justify-between items-center mb-6">
                        <div className="relative flex-1 max-w-md">
                          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Buscar grupo..."
                            value={groupTabSearch}
                            onChange={handleGroupTabSearchChange}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                            autoComplete="off"
                          />
                        </div>
                        <button
                          onClick={openAddGroupModal}
                          className="flex items-center gap-2 px-6 py-3 bg-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                        >
                          <FiPlus className="w-4 h-4" />
                          Agregar grupo
                        </button>
                      </div>

                      {/* Groups Table */}
                      <div className="overflow-hidden border border-gray-200 rounded-lg">
                        <div className="overflow-x-auto max-h-96">
                          <table className="w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Grupo
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Descripción
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Acciones
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {filteredGroupsTab.map((group) => (
                                <motion.tr
                                  key={group.id}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="hover:bg-gray-50 transition-colors duration-200"
                                >
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">
                                      {group.nombre}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="text-sm text-gray-900">
                                      {group.descripcion}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex items-center space-x-2">
                                      <button
                                        onClick={() => openEditGroupModal(group)}
                                        className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-100 rounded-md transition-colors duration-200"
                                      >
                                        <FiEdit3 className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => openDeleteGroupModal(group)}
                                        className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-md transition-colors duration-200"
                                      >
                                        <FiTrash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </motion.tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </Card>
                  )}

                  {tab === "permisos" && (
                    <Card
                      title="Gestión de Permisos"
                      subtitle="Visualiza todos los permisos disponibles"
                      icon={FiShield}
                    >
                      {/* Search Bar */}
                      <div className="relative mb-6">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Buscar permiso..."
                          value={searchPermisoTab}
                          onChange={handleSearchPermisoTabChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                          autoComplete="off"
                        />
                      </div>

                      {/* Permissions content */}
                      {renderVariablesContent()}
                    </Card>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {/* Modal de edición de permisos - Mejorado */}
          <AnimatePresence>
            {modalOpen && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 modal-backdrop"
                style={{ 
                  zIndex: 9999,
                  backdropFilter: 'blur(4px)',
                  WebkitBackdropFilter: 'blur(4px)'
                }}
                onClick={handleBackgroundClick}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                  style={{ zIndex: 10000 }}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <FiShield className="w-6 h-6 text-indigo-600" />
                      <h3 className="text-lg font-semibold text-gray-900">
                        Permisos: {selectedGroup?.nombre}
                      </h3>
                    </div>
                    <button
                      onClick={onClose}
                      className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                    >
                      <FiX className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  {/* Search */}
                  <div className="p-6 border-b border-gray-200 flex-shrink-0">
                    <div className="relative">
                      <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Buscar permiso..."
                        value={searchPermiso}
                        onChange={handleSearchPermisoChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      />
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Seleccione los permisos que desea asignar al grupo
                    </p>
                  </div>

                  {/* Permissions List */}
                  <div className="p-6 flex-1 overflow-y-auto min-h-0">
                    <div className="space-y-2">
                      {filteredPermisos.map((permiso) => (
                        <label
                          key={permiso.id}
                          className="flex items-center p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors duration-200"
                        >
                          <input
                            type="checkbox"
                            checked={checkedPermisos.some(
                              (checkedP) => checkedP.id === permiso.id
                            )}
                            onChange={() => handleCheckPermiso(permiso)}
                            className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                          />
                          <span className="ml-3 text-sm text-gray-900">
                            {permiso.nombre}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 p-6 bg-gray-50 rounded-b-xl flex-shrink-0 border-t border-gray-200">
                    <button
                      onClick={() => {
                        setConfirmModalOpen(true);
                        onClose();
                      }}
                      className="flex-1 px-4 py-2 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200"
                    >
                      Guardar cambios
                    </button>
                    <button
                      onClick={onClose}
                      className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors duration-200"
                    >
                      Cancelar
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Modal Agregar/Editar Grupo - Mejorado */}
          <AnimatePresence>
            {groupModalOpen && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center modal-backdrop"
                style={{ 
                  zIndex: 9999,
                  backdropFilter: 'blur(4px)',
                  WebkitBackdropFilter: 'blur(4px)'
                }}
                onClick={handleGroupModalBackgroundClick}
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
                      <FiUsers className="w-6 h-6 text-indigo-600" />
                      <h3 className="text-lg font-semibold text-gray-900">
                        {groupModalMode === "add" ? "Agregar Grupo" : "Editar Grupo"}
                      </h3>
                    </div>
                    <button
                      onClick={closeGroupModal}
                      className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                    >
                      <FiX className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  {/* Form */}
                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre
                      </label>
                      <input
                        type="text"
                        value={groupForm.nombre}
                        onChange={(e) =>
                          setGroupForm({ ...groupForm, nombre: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                        placeholder="Nombre del grupo"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Descripción
                      </label>
                      <textarea
                        value={groupForm.descripcion}
                        onChange={(e) =>
                          setGroupForm({ ...groupForm, descripcion: e.target.value })
                        }
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                        placeholder="Descripción del grupo"
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 p-6 bg-gray-50 rounded-b-xl">
                    <button
                      onClick={handleGroupModalSubmit}
                      className="flex-1 px-4 py-2 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200"
                    >
                      {groupModalMode === "add" ? "Agregar" : "Guardar"}
                    </button>
                    <button
                      onClick={closeGroupModal}
                      className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors duration-200"
                    >
                      Cancelar
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Modal de mensaje */}
          <ModalMessage
            isOpen={modalMessageOpen}
            onClose={() => setModalMessageOpen(false)}
            message={modalMessage}
            textBtn1="Aceptar"
            btn1={() => setModalMessageOpen(false)}
            disable={false}
            type={modalMessageType}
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

          {/* Modal Confirmación Guardar Configuración de Tablas */}
          <ModalMessage
            isOpen={confirmTablesModalOpen}
            onClose={() => setConfirmTablesModalOpen(false)}
            message="¿Seguro que deseas guardar la configuración de tablas permitidas para carga manual?"
            textBtn1="Guardar"
            textBtn2="Cancelar"
            btn1={handleConfirmTablesConfiguration}
            btn2={() => setConfirmTablesModalOpen(false)}
            disable={loading}
          />
        </main>
      </div>
    </div>
  );
};

export default AdminPermisos;
