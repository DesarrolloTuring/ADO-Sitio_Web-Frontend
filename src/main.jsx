import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import routes from './routes'
import './index.css'
import { SidebarProvider } from './hooks/sidebarContext'
import { SyncProvider } from './hooks/contextSync'
import { ProcessProvider } from './hooks/contextProcess'
import { VariablesProvider } from './hooks/contextVariables'

const router = createBrowserRouter(routes);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SidebarProvider>
      <VariablesProvider>
      <ProcessProvider>
        <SyncProvider>
          <RouterProvider router={router} />
        </SyncProvider>
      </ProcessProvider>
      </VariablesProvider>
    </SidebarProvider>
  </React.StrictMode>,
)
