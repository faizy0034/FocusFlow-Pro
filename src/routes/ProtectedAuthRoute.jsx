import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedAuthRoute = ({ children }) => {
  const user = localStorage.getItem("focusflowUser");
  if (user) {
    return <Navigate to="/tasks" replace />;
  }
  return children;
};

export default ProtectedAuthRoute;
