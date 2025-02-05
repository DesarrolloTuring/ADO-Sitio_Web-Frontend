import Login from "./screens/login";
import ExecuteStoredProcedure from "./screens/executeStoreProcedure";
import ResultStoredProcedure from "./screens/resultStoredProcedure";
import AdministradorCatalogos from "./screens/administradorCatalogos";
import CargarInformacion from "./screens/cargarInformacion";
import EditorDeRegistros from "./screens/editorDeRegistros";
import Sincronizacion from "./screens/sincronizacion";
import RegistroLogs from "./screens/registroLogs";
import ProtectedRoute from "./components/protectedRoute";
import Home from "./screens/home";

const routes = [
  {
    path: '/',
    element: <Login />,
  },
  {
    path: '/home',
    element: <ProtectedRoute element={<Home />} />,

  },
  {
    path: '/executeStoreProcedure',
    element: <ProtectedRoute element={<ExecuteStoredProcedure />} />,
    children: [
      {
        path: 'result',
        element: <ProtectedRoute element={<ResultStoredProcedure />} />
      }
    ]
  },
  {
    path: '/administradorCatalogos',
    element: <ProtectedRoute element={<AdministradorCatalogos />} />,
  },
  {
    path: '/cargarInformacion',
    element: <ProtectedRoute element={<CargarInformacion />} />,
  },
  {
    path: '/editorDeRegistros',
    element: <ProtectedRoute element={<EditorDeRegistros />} />,
  },
  {
    path: '/sincronizacion',
    element: <ProtectedRoute element={<Sincronizacion />} />,
  },
  {
    path: '/registroLogs',
    element: <ProtectedRoute element={<RegistroLogs />} />,
  }
];

export default routes;
