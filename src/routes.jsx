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

const appRoutes = [
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Navigate to={'/login'} replace />
      </ProtectedRoute>
    ),
  },
  {
    path: '/login',
    element: (
      <ProtectedRoute>
        <Login />
      </ProtectedRoute>
    ),
  },
  {
    path: ('/home'),
    element: (
      <ProtectedRoute>
        <Home />
      </ProtectedRoute>
    ),
  },
  {
    path: ('/unauthorized'),
    element: (
      <Unauthorized />
    ),
  },
  {
    path: ('/executeStoreProcedure'),
    element: (
      <ProtectedRoute requiredPermissions={['Ejecutar_Procesos']}>
        <ExecuteProcess />
      </ProtectedRoute>
    ),
  },
  {
    path: ('/sincronizacion'),
    element: (
      <ProtectedRoute requiredPermissions={["Sincronizar"]}>
        <Sincronizacion />
      </ProtectedRoute>
    ),
  },
  {
    path: ('/adminVariables'),
    element: (
      <ProtectedRoute requiredPermissions={['Agregar_Variables', 'Editar_Variables', 'Eliminar_Variables']}>
        <AdminVariables />
      </ProtectedRoute>
    ),
  },
  // {
  //   path: ('/adminPermisos'),
  //   element: (
  //     <ProtectedRoute requiredPermissions={['Administración']}>
  //       <AdminPermisos />
  //     </ProtectedRoute>
  //   ),
  // },

  // {
  //   path: ('/adminPermisos'),
  //   element: (
  //     <ProtectedRoute requiredPermissions={['Administración']}>
  //       <AdminPermisos />
  //     </ProtectedRoute>
  //   ),
  // },

  // {
  //   path: ('/administradorCatalogos'),
  //   element: (
  //     <ProtectedRoute>
  //       <AdministradorCatalogos />
  //     </ProtectedRoute>
  //   ),
  // },
  // {
  //   path: ('/cargarInformacion'),
  //   element: (
  //     <ProtectedRoute>
  //       <CargarInformacion />
  //     </ProtectedRoute>
  //   ),
  // },
  // {
  //   path: ('/editorDeRegistros'),
  //   element: (
  //     <ProtectedRoute>
  //       <EditorDeRegistros />
  //     </ProtectedRoute>
  //   ),
  // },
  // {
  //   path: ('/registroLogs'),
  //   element: (
  //     <ProtectedRoute>
  //       <RegistroLogs />
  //     </ProtectedRoute>
  //   ),
  // },
  // {
  //   path: ('/adminPermisos'),
  //   element: (
  //     <ProtectedRoute>
  //       <AdminPermisos />
  //     </ProtectedRoute>
  //   ),
  // }
];

export default appRoutes;