import React from "react";
import { Navigate } from "react-router-dom";

const isAuthenticated = () => {
    const tokenData = localStorage.getItem("authToken");
    if (!tokenData) return false;

    const { token, expiresAt } = JSON.parse(tokenData);
    if (!token || Date.now() > expiresAt) {
        localStorage.removeItem("authToken");
        return false;
    }

    return true;
};

const ProtectedRoute = ({ element }) => {
    return isAuthenticated() ? element : <Navigate to="/" replace />;
};

export default ProtectedRoute;
