import { Navigate } from 'react-router-dom';

import ExecuteProcess from "./screens/executeProcess";
import AdministradorCatalogos from "./screens/administradorCatalogos";
import CargarInformacion from "./screens/cargarInformacion";
import EditorDeRegistros from "./screens/editorDeRegistros";
import Sincronizacion from "./screens/sincronizacion";
import RegistroLogs from "./screens/registroLogs";
import AdminPermisos from "./screens/adminPermisos";
import AdminVariables from "./screens/adminVariables";
import Home from "./screens/home";
import Login from './screens/login';
import Unauthorized from './screens/errorUnauthorized';
import ProtectedRoute from './components/protectedRoute';

export const contextpath = 'sitioweb';
export const withContext = (route) => `/${contextpath}${route}`;

const appRoutes = [
  // {
  //   path: '/',
  //   element: (
  //     <ProtectedRoute>
  //       <Navigate to={withContext('/login')} replace />
  //     </ProtectedRoute>
  //   ),
  // },
  {
    path: withContext('/'),
    element: (
      <ProtectedRoute>
        <Navigate to={withContext('/login')} replace />
      </ProtectedRoute>
    ),
  },
  {
    path: withContext('/login'),
    element: (
      <ProtectedRoute>
        <Login />
      </ProtectedRoute>
    ),
  },
  {
    path: withContext('/home'),
    element: (
      <ProtectedRoute>
        <Home />
      </ProtectedRoute>
    ),
  },
  {
    path: withContext('/unauthorized'),
    element: (
      <Unauthorized />
    ),
  },
  {
    path: withContext('/executeStoreProcedure'),
    element: (
      <ProtectedRoute requiredPermissions={['Ejecutar_Procesos']}>
        <ExecuteProcess />
      </ProtectedRoute>
    ),
  },
  {
    path: withContext('/sincronizacion'),
    element: (
      <ProtectedRoute requiredPermissions={["Sincronizar"]}>
        <Sincronizacion />
      </ProtectedRoute>
    ),
  },
  {
    path: withContext('/adminVariables'),
    element: (
      <ProtectedRoute requiredPermissions={['Agregar_Variables', 'Editar_Variables', 'Eliminar_Variables']}>
        <AdminVariables />
      </ProtectedRoute>
    ),
  },
  // {
  //   path: withContext('/adminPermisos'),
  //   element: (
  //     <ProtectedRoute requiredPermissions={['Administración']}>
  //       <AdminPermisos />
  //     </ProtectedRoute>
  //   ),
  // },

  // {
  //   path: withContext('/adminPermisos'),
  //   element: (
  //     <ProtectedRoute requiredPermissions={['Administración']}>
  //       <AdminPermisos />
  //     </ProtectedRoute>
  //   ),
  // },

  // {
  //   path: withContext('/administradorCatalogos'),
  //   element: (
  //     <ProtectedRoute>
  //       <AdministradorCatalogos />
  //     </ProtectedRoute>
  //   ),
  // },
  // {
  //   path: withContext('/cargarInformacion'),
  //   element: (
  //     <ProtectedRoute>
  //       <CargarInformacion />
  //     </ProtectedRoute>
  //   ),
  // },
  // {
  //   path: withContext('/editorDeRegistros'),
  //   element: (
  //     <ProtectedRoute>
  //       <EditorDeRegistros />
  //     </ProtectedRoute>
  //   ),
  // },
  // {
  //   path: withContext('/registroLogs'),
  //   element: (
  //     <ProtectedRoute>
  //       <RegistroLogs />
  //     </ProtectedRoute>
  //   ),
  // },
  // {
  //   path: withContext('/adminPermisos'),
  //   element: (
  //     <ProtectedRoute>
  //       <AdminPermisos />
  //     </ProtectedRoute>
  //   ),
  // }
];

export default appRoutes;