import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

// Contexts
import { AuthProvider } from "./contexts/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";

// Layout & Guards
import PrivateRoute from "./components/PrivateRoute";
import Layout from "./components/Layout";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import IncidentForm from "./pages/IncidentForm";
import IncidentList from "./pages/IncidentList";
import UserManagement from "./pages/UserManagement";
import LookupManagement from "./pages/LookupManagement";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import RouteTest from "./pages/RouteTest";
import RoleManagement from "./pages/RoleManagement";
import WorkflowAdmin from "./components/WorkflowAdmin";
import WorkflowListView from "./components/IncidentWorkflowList";
import MenuManagement from "./components/admin/MenuManagement";
import HelpPage from "./pages/HelpPage";

/**
 * Theme Configuration
 */
const theme = createTheme({
  palette: {
    primary: { main: "#1976d2" },
    secondary: { main: "#dc004e" },
    background: { default: "#f5f5f5" }
  }
});

/**
 * Application Routes
 */
function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <AuthProvider>
        <LanguageProvider>

          <BrowserRouter>

            <Routes>

              {/* Public Routes */}
              <Route path="/login" element={<Login />} />

              {/* Root redirect - handles both authenticated and unauthenticated users */}
              <Route
                path="/"
                element={
                  <Navigate to="/incidents" replace />
                }
              />

              {/* Protected Layout Routes */}
              <Route
                path="/"
                element={
                  <PrivateRoute>
                    <Layout />
                  </PrivateRoute>
                }
              >
                {/* Dashboard */}
                <Route path="dashboard" element={<Dashboard />} />

                {/* Incident Module */}
                <Route path="incidents" element={<IncidentList />} />
                <Route path="incidents/new" element={<IncidentForm />} />
                <Route path="incidents/:id/edit" element={<IncidentForm />} />
                <Route path="workflow" element={<WorkflowListView />} />
                <Route path="workflow/new" element={<WorkflowAdmin />} />
                <Route path="workflow/:workflowId" element={<WorkflowAdmin />} />
                <Route path="menus" element={<MenuManagement />} />
                <Route path="/help" element={<HelpPage />} />

                {/* Administration */}

                <Route
                  path="workflow"
                  element={
                    <PrivateRoute requiredRoles={["admin"]}>
                      <WorkflowAdmin />
                    </PrivateRoute>
                  }
                />


                <Route
                  path="roles"
                  element={
                    <PrivateRoute requiredRoles={["admin"]}>
                      <RoleManagement />
                    </PrivateRoute>
                  }
                />

                <Route
                  path="users"
                  element={
                    <PrivateRoute requiredRoles={["admin"]}>
                      <UserManagement />
                    </PrivateRoute>
                  }
                />

                <Route
                  path="lookups"
                  element={
                    <PrivateRoute requiredRoles={["admin"]}>
                      <LookupManagement />
                    </PrivateRoute>
                  }
                />

                {/* Reports */}
                <Route
                  path="reports"
                  element={
                    <PrivateRoute >
                      <Reports />
                    </PrivateRoute>
                  }
                />

                <Route path="profile" element={<Profile />} />
                <Route path="route-test/*" element={<RouteTest />} />

              </Route>

            </Routes>

          </BrowserRouter>

        </LanguageProvider>
      </AuthProvider>

    </ThemeProvider>
  );
}

export default App;