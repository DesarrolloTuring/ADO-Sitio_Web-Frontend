import { Navigate } from 'react-router-dom';

import ExecuteProcess from "./screens/executeProcess";
import AdministradorCatalogos from "./screens/administradorCatalogos";
// import CargarInformacion from "./screens/cargarInformacion";
import EditorDeRegistros from "./screens/editorDeRegistros";
import Sincronizacion from "./screens/sincronizacion";
import RegistroLogs from "./screens/registroLogs";
import AdminPermisos from "./screens/adminPermisos";
import AdminVariables from "./screens/adminVariables";
import Home from "./screens/home";
import Login from './screens/login';
import Unauthorized from './screens/errorUnauthorized';
import ProtectedRoute from './components/protectedRoute';
import CargaInicio from './screens/cargaDatos/cargaInicio';
import CargaArchivo from './screens/cargaDatos/cargaArchivo';
import CargaCorreccion from './screens/cargaDatos/cargaCorreccion';
import CargaHistorial from './screens/cargaDatos/cargaHistorial';
import CargaSeguimiento from './screens/cargaDatos/cargaSeguimiento';
import EdicionRegistros from './screens/edicionDatos/edicionRegistros';

// Módulo de Carga de datos: todas sus pantallas requieren el permiso Cargar_Datos.
const rutaCarga = (path, element) => ({
  path,
  element: <ProtectedRoute requiredPermissions={['Cargar_Datos']}>{element}</ProtectedRoute>,
});

const rutaEdicion = (path, element) => ({
  path,
  element: <ProtectedRoute requiredPermissions={['Editar_Datos']}>{element}</ProtectedRoute>,
});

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
  {
    path: ('/administradorCatalogos'),
    element: (
      <ProtectedRoute>
        <AdministradorCatalogos />
      </ProtectedRoute>
    ),
  },
  {
    path: ('/registroLogs'),
    element: (
      <ProtectedRoute>
        <RegistroLogs />
      </ProtectedRoute>
    ),
  },
  {
    path: ('/adminPermisos'),
    element: (
      <ProtectedRoute>
        <AdminPermisos />
      </ProtectedRoute>
    ),
  },
  rutaCarga('/cargaDatos', <CargaInicio />),
  rutaCarga('/cargaDatos/historial', <CargaHistorial />),
  rutaCarga('/cargaDatos/archivo/:clave', <CargaArchivo />),
  rutaCarga('/cargaDatos/correccion/:procesoId', <CargaCorreccion />),
  rutaCarga('/cargaDatos/seguimiento/:procesoId', <CargaSeguimiento />),
  // Módulo de Edición (bajas y correcciones puntuales): su propio permiso (Editar_Datos); dar de baja pide además Dar_Baja_Datos.
  rutaEdicion('/edicionDatos', <EdicionRegistros />),
  rutaEdicion('/edicionDatos/:clave', <EdicionRegistros />),
];

export default appRoutes;