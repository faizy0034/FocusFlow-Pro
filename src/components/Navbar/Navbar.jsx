import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Navbar.css";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const { logout } = useAuth();

  // Update login status on route change
  useEffect(() => {
    const user = localStorage.getItem("focusflowUser");
    setIsLoggedIn(!!user);
  }, [location]);

  const handleLogout = () => {
    logout(); // Use context logout for full refresh
    toast.success("Logged out successfully!");
    // No need to navigate, logout will reload the page
  };

  const NavLinkItem = ({ to, label }) => (
    <li>
      <Link
        to={to}
        className={currentPath === to ? "nav-link active" : "nav-link"}
        onClick={() => setMenuOpen(false)}
      >
        {label}
      </Link>
    </li>
  );

  // Framer Motion variants for hamburger icon
  const iconVariants = {
    closed: { rotate: 0 },
    open: { rotate: 90 },
  };

  // Framer Motion variants for mobile menu
  const menuVariants = {
    hidden: { x: "100%", opacity: 0 },
    visible: { x: 0, opacity: 1 },
    exit: { x: "100%", opacity: 0 },
  };

  // Overlay fade effect
  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 0.5 },
    exit: { opacity: 0 },
  };

  return (
    <nav className="navbar">
      {/* Logo */}
      <div className="navbar-logo">
        <Link to="/">FocusFlow Pro</Link>
      </div>

      {/* Hamburger Icon with Framer Motion */}
      <motion.div
        className="menu-icon"
        onClick={() => setMenuOpen(!menuOpen)}
        animate={menuOpen ? "open" : "closed"}
        variants={iconVariants}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </motion.div>

      {/* Desktop Menu */}
      <ul className="nav-links">
        <NavLinkItem to="/" label="Home" />
        <NavLinkItem to="/tasks" label="Tasks" />
        <NavLinkItem to="/profile" label="Profile" />
        {isLoggedIn ? (
          <li>
            <button className="auth-btn" onClick={handleLogout}>
              Logout
            </button>
          </li>
        ) : (
          <>
            <NavLinkItem to="/login" label="Login" />
            <NavLinkItem to="/signup" label="Sign Up" />
          </>
        )}
      </ul>

      {/* Mobile Menu & Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Overlay for fade effect */}
            <motion.div
              className="mobile-overlay"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={overlayVariants}
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                background: "#000",
                zIndex: 999,
              }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.ul
              className="mobile-menu"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={menuVariants}
              transition={{ duration: 0.3 }}
              style={{ zIndex: 1000 }}
            >
              <NavLinkItem to="/" label="Home" />
              <NavLinkItem to="/tasks" label="Tasks" />
              <NavLinkItem to="/profile" label="Profile" />
              {isLoggedIn ? (
                <li>
                  <button
                    className="auth-btn"
                    onClick={() => {
                      handleLogout();
                      setMenuOpen(false);
                    }}
                  >
                    Logout
                  </button>
                </li>
              ) : (
                <>
                  <NavLinkItem to="/login" label="Login" />
                  <NavLinkItem to="/signup" label="Sign Up" />
                </>
              )}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
