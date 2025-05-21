import React from 'react'; // Necesario si usas JSX
import { Navigate } from 'react-router-dom';

// Importa tus componentes de pantalla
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

import ProtectedRoute from './components/protectedRoute';

const appRoutes = [
  {
    path: '/',
    element: <Navigate to="/login" replace />,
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
    path: '/home',
    element: (
      <ProtectedRoute>
        <Home />
      </ProtectedRoute>
    ),
  },
  {
    path: '/executeStoreProcedure',
    element: (
      <ProtectedRoute>
        <ExecuteProcess />
      </ProtectedRoute>
    ),
  },
  {
    path: '/sincronizacion',
    element: (
      <ProtectedRoute>
        <Sincronizacion />
      </ProtectedRoute>
    ),
  },
  {
    path: '/adminVariables',
    element: (
      <ProtectedRoute>
        <AdminVariables />
      </ProtectedRoute>
    ),
  },
  {
    path: '/administradorCatalogos',
    element: (
      <ProtectedRoute>
        <AdministradorCatalogos />
      </ProtectedRoute>
    ),
  },
  {
    path: '/cargarInformacion',
    element: (
      <ProtectedRoute>
        <CargarInformacion />
      </ProtectedRoute>
    ),
  },
  {
    path: '/editorDeRegistros',
    element: (
      <ProtectedRoute>
        <EditorDeRegistros />
      </ProtectedRoute>
    ),
  },
  {
    path: '/registroLogs',
    element: (
      <ProtectedRoute>
        <RegistroLogs />
      </ProtectedRoute>
    ),
  },
  {
    path: '/adminPermisos',
    element: (
      <ProtectedRoute>
        <AdminPermisos />
      </ProtectedRoute>
    ),
  }
];

export default appRoutes;