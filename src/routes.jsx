import ExecuteStoredProcedure from "./screens/executeStoreProcedure";
import AdministradorCatalogos from "./screens/administradorCatalogos";
import CargarInformacion from "./screens/cargarInformacion";
import EditorDeRegistros from "./screens/editorDeRegistros";
import Sincronizacion from "./screens/sincronizacion";
import RegistroLogs from "./screens/registroLogs";
import AdminVariables from "./screens/adminVariables";
import Home from "./screens/home";
import { Navigate } from "react-router-dom";

const routes = [
  {
    path: '/',
    element: <Navigate to="/home" replace />,
  },
  {
    path: '/home',
    element: <Home />,
  },
  {
    path: '/executeStoreProcedure',
    element: <ExecuteStoredProcedure />,
    
  },
  {
    path: '/administradorCatalogos',
    element: <AdministradorCatalogos />,
  },
  {
    path: '/adminVariables',
    element: <AdminVariables />,
  },
  {
    path: '/cargarInformacion',
    element: <CargarInformacion />,
  },
  {
    path: '/editorDeRegistros',
    element: <EditorDeRegistros />,
  },
  {
    path: '/sincronizacion',
    element: <Sincronizacion />,
  },
  {
    path: '/registroLogs',
    element: <RegistroLogs />,
  }
];

export default routes;
