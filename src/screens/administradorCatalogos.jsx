import '../css/administradorCatalogos.css';
import '../css/generalModulos.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { useState } from "react";
// import imgEdit from '../assets/images/editar.png';
// import imgDelete from '../assets/images/eliminar.png';
import imgAdd from '../assets/images/add.png';

// const mockCatalogos = [
//   { id: 1, nombre: "Ventas", descripcion: "Ventas", orden: 20, estado: "Activo" },
//   { id: 2, nombre: "Costo de ventas", descripcion: "Cto de ventas", orden: 21, estado: "Activo" },
//   { id: 3, nombre: "Márgen bruto", descripcion: "Mgn bruto", orden: 22, estado: "Inactivo" },
//   { id: 4, nombre: "Costos directos", descripcion: "Ctos directos", orden: 23, estado: "Activo" },
//   { id: 5, nombre: "Costos de operación", descripcion: "Ctos operac", orden: 24, estado: "Inactivo" },
// ];

const AdministradorCatalogos = () => {
  const [tipoTabla, setTipoTabla] = useState("dimensiones");
  const [tabla, setTabla] = useState("lineasFinancieras");
  const [filtro, setFiltro] = useState("");
  // const [catalogos, setCatalogos] = useState(mockCatalogos);

  return (
    <div className="app-container">
      <Header />
      <div className="main-container">
        <Sidebar />
        <main className="main-content">
          <div className="content_base">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Tipo de tabla</label>
                  <select className="select-category" value={tipoTabla} onChange={e => setTipoTabla(e.target.value)}>
                    <option value="dimensiones">Tablas de dimensiones</option>
                    <option value="hechos">Tablas de hechos</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Tabla</label>
                  <select className="select-category" value={tabla} onChange={e => setTabla(e.target.value)}>
                    <option value="lineasFinancieras">Líneas financieras</option>
                    <option value="otraTabla">Otra tabla</option>
                  </select>
                </div>
                <button className="bg-[#7c3aed] text-white px-4 py-2 rounded flex items-center gap-2 font-bold h-9 ml-2">
                  <img src={imgAdd} alt="Agregar" className="w-5 h-5" />
                  Agregar Registro
                </button>
              </div>
              <div className="flex gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Filtros</label>
                  <select className="select-category" value={filtro} onChange={e => setFiltro(e.target.value)}>
                    <option value="">Seleccionar</option>
                  </select>
                </div>
                <button className="bg-[#7c3aed] text-white px-6 py-2 rounded font-bold h-9">Consultar</button>
              </div>
              <div className="mt-4">
                <table className="preview-table" style={{width: "100%"}}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Descripción</th>
                      <th>Orden</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* {catalogos.map(row => (
                      <tr key={row.id}>
                        <td>{row.id}</td>
                        <td>{row.nombre}</td>
                        <td>{row.descripcion}</td>
                        <td>{row.orden}</td>
                        <td style={{color: "#222"}}>{row.estado}</td>
                        <td>
                          <button className="edit-button" title="Editar">
                            <img src={imgEdit} alt="Editar" className="h-5 w-5" />
                          </button>
                          <button className="edit-button" title="Eliminar">
                            <img src={imgDelete} alt="Eliminar" className="h-5 w-5" />
                          </button>
                        </td>
                      </tr>
                    ))} */}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdministradorCatalogos;