// src/index.js o src/main.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import appRoutes from './routes'; // Asegúrate que el nombre del archivo sea el correcto (routes.js o appRoutes.js)
import './index.css';

// Tus Providers existentes
import { SidebarProvider } from './hooks/sidebarContext';
import { SyncProvider } from './hooks/contextSync';
import { ProcessProvider } from './hooks/contextProcess';
import { VariablesProvider } from './hooks/contextVariables';

// Importa el AuthProvider
import { AuthProvider } from './context/AuthContext'; // Asegúrate que la ruta sea correcta

const router = createBrowserRouter(appRoutes); // Usa 'appRoutes' si así se llama tu archivo exportado

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider> {/* AuthProvider envuelve a todos los demás y al RouterProvider */}
      <SidebarProvider>
        <VariablesProvider>
          <ProcessProvider>
            <SyncProvider>
              <RouterProvider router={router} />
            </SyncProvider>
          </ProcessProvider>
        </VariablesProvider>
      </SidebarProvider>
    </AuthProvider>
  </React.StrictMode>
);
