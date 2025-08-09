import React from "react";
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Dashboard from "./components/Dashboard/Dashboard";
import Tasks from "./pages/Tasks";
import Profile from "./pages/Profile";
import Login from "./components/Auth/Login";
import Signup from "./components/Auth/Register";
import Navbar from "./components/Navbar/Navbar";
import ProtectedAuthRoute from "./routes/ProtectedAuthRoute";
import HomeUser from "./pages/HomeUser";
import ProtectedRoute from "./routes/ProtectedRoute";
import { ToastContainer } from "react-toastify";

const App = () => {
  const isLoggedIn = localStorage.getItem("focusflowUser");

  return (
    <>
      <Navbar />
      <Routes>
        {/* Home page changes based on login status */}
        <Route path="/" element={isLoggedIn ? <HomeUser /> : <Home />} />

        {/* Auth pages (blocked for logged-in users) */}
        <Route
          path="/login"
          element={
            <ProtectedAuthRoute>
              <Login />
            </ProtectedAuthRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <ProtectedAuthRoute>
              <Signup />
            </ProtectedAuthRoute>
          }
        />

        {/* Protected routes (must be logged in) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <Tasks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
};

export default App;
