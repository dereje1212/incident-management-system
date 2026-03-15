import React from "react";
import { Navigate, useLocation, Outlet } from "react-router-dom";
import { CircularProgress, Box } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";


const PrivateRoute = ({ children, requiredRoles = [] }) => {

  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return <CircularProgress />;
  }

  const token = localStorage.getItem("token");

  if (!isAuthenticated || !user || !token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ✅ DEVELOPMENT FULL ACCESS MODE
  if (process.env.NODE_ENV === "development") {
    return children;
  }

  const userRole = (user?.role?.name || user?.role || "").toLowerCase();

  if (userRole === "admin") {
    return children;
  }

  if (requiredRoles.length > 0) {

    const allowed = requiredRoles
      .map(r => r.toLowerCase())
      .includes(userRole);

    if (!allowed) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

export default PrivateRoute;