// src/index.js o src/main.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import appRoutes from './routes'; 
import './index.css';

import { SidebarProvider } from './hooks/sidebarContext';
import { SyncProvider } from './hooks/contextSync';
import { ProcessProvider } from './hooks/contextProcess';
import { VariablesProvider } from './hooks/contextVariables';
import { AuthProvider } from './context/AuthContext'; 

const router = createBrowserRouter(appRoutes, {
  basename: '/sitioweb',
}); 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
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
