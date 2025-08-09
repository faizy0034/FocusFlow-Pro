import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./HomeUser.css";

function getInitials(email) {
  if (!email) return "U";
  return email[0].toUpperCase();
}

function getAccountCreated(email) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find((u) => u.email === email);
  return user?.createdAt || "N/A";
}

function getUserTaskCount(email) {
  const tasks = JSON.parse(localStorage.getItem("focusflowTasks")) || [];
  return tasks.filter((t) => t.userEmail === email).length;
}

const Profile = () => {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const didNavigate = useRef(false);
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newEmail, setNewEmail] = useState(user?.email || "");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  // Avatar upload logic
  const [avatar, setAvatar] = useState(() => {
    const storedUser = JSON.parse(localStorage.getItem("focusflowUser"));
    return storedUser?.avatar || null;
  });
  const [showAvatarInput, setShowAvatarInput] = useState(true);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("focusflowUser"));
    if (storedUser) {
      setEmail(storedUser.email);
    }
  }, []);

  // Sync profile state with user context after updates
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (user) {
      setEmail(user.email);
      setNewEmail(user.email);
      setAvatar(user.avatar || null);
      setShowAvatarInput(!user.avatar);
      setRefreshKey((k) => k + 1); // force re-render
    }
  }, [user]);

  useEffect(() => {
    if (typeof user === 'undefined') return;
    if (user === null && !didNavigate.current) {
      didNavigate.current = true;
      navigate('/login');
    }
  }, [user, navigate]);

  // Wait for user context to load before rendering or navigating
  if (typeof user === 'undefined') {
    return <div style={{ color: '#fff', textAlign: 'center', marginTop: '2rem' }}>Loading profile...</div>;
  }
  if (user === null) {
    return <div style={{ color: '#fff', textAlign: 'center', marginTop: '2rem' }}>Redirecting to login...</div>;
  }

  // Update password
  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (!password || !newPassword) {
      toast.error("Please enter both current and new password.");
      return;
    }
    let users = JSON.parse(localStorage.getItem("users")) || [];
    const idx = users.findIndex(
      (u) => u.email === user.email && u.password === password
    );
    if (idx === -1) {
      toast.error("Current password is incorrect.");
      return;
    }
    users[idx].password = newPassword;
    localStorage.setItem("users", JSON.stringify(users));
    login(users[idx]); // Update context and localStorage
    toast.success("Password updated!");
    setPassword("");
    setNewPassword("");
  };

  // Update email
  const handleEmailUpdate = (e) => {
    e.preventDefault();
    if (!newEmail || !newEmail.includes("@")) {
      toast.error("Please enter a valid email.");
      return;
    }
    let users = JSON.parse(localStorage.getItem("users")) || [];
    if (users.some((u) => u.email === newEmail && u.email !== user.email)) {
      toast.error("Email already in use.");
      return;
    }
    const idx = users.findIndex((u) => u.email === user.email);
    if (idx === -1) return;
    // Update email in users
    users[idx].email = newEmail;
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("focusflowUser", JSON.stringify(users[idx]));
    // Update email in all tasks
    let tasks = JSON.parse(localStorage.getItem("focusflowTasks")) || [];
    tasks = tasks.map((task) =>
      task.userEmail === user.email ? { ...task, userEmail: newEmail } : task
    );
    localStorage.setItem("focusflowTasks", JSON.stringify(tasks));
    login(users[idx]);
    setEmail(newEmail);
    toast.success("Email updated!");
  };

  // Delete account
  const handleDeleteAccount = () => {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    users = users.filter((u) => u.email !== user.email);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.removeItem("focusflowUser");
    toast.success("Account deleted.");
    logout();
  };

  // Add account creation date if missing
  React.useEffect(() => {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    const idx = users.findIndex((u) => u.email === user.email);
    if (idx !== -1 && !users[idx].createdAt) {
      users[idx].createdAt = new Date().toISOString().split("T")[0];
      localStorage.setItem("users", JSON.stringify(users));
    }
  }, [user]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(reader.result);
      setShowAvatarInput(false);
      // Save avatar to user
      let users = JSON.parse(localStorage.getItem("users")) || [];
      const idx = users.findIndex((u) => u.email === user.email);
      if (idx !== -1) {
        users[idx].avatar = reader.result;
        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("focusflowUser", JSON.stringify(users[idx]));
        login(users[idx]);
      }
      toast.success("Avatar updated!");
    };
    reader.readAsDataURL(file);
  };

  const handleEditAvatar = () => {
    setShowAvatarInput(true);
  };

  return (
    <div
      key={refreshKey}
      style={{
        maxWidth: 500,
        margin: "2rem auto",
        background:
          "linear-gradient(135deg,#1e293b,#233153)",
        borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
        padding: "2.5rem 2rem",
        color: "#fff",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "2rem" }}>
        <div className="profile-avatar" style={{ width: 80, height: 80, borderRadius: "50%", background: avatar ? `url(${avatar}) center/cover` : "#14b8a6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: "bold", marginBottom: 12, boxShadow: "0 2px 8px rgba(20,184,166,0.2)", overflow: "hidden" }}>
          {!avatar && getInitials(email)}
        </div>
        {showAvatarInput ? (
          <input type="file" accept="image/*" onChange={handleAvatarChange} className="profile-avatar-input" />
        ) : (
          <button onClick={handleEditAvatar} style={{ marginBottom: 8, background: '#6366f1', color: '#fff', padding: '8px 18px', borderRadius: 6, border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Edit Image</button>
        )}
        <div style={{ fontSize: 20, fontWeight: "bold" }}>{email}</div>
        <div
          style={{
            fontSize: 14,
            opacity: 0.7,
            marginTop: 4,
          }}
        >
          Account created: {getAccountCreated(email)}
        </div>
        <div
          style={{
            fontSize: 14,
            opacity: 0.7,
            marginTop: 4,
          }}
        >
          Total tasks: {getUserTaskCount(email)}
        </div>
      </div>
      <form
        onSubmit={handleEmailUpdate}
        style={{ marginBottom: "1.5rem" }}
      >
        <h3 style={{ marginBottom: 8 }}>Change Email</h3>
        <input
          type="email"
          placeholder="New Email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          style={{
            marginBottom: 8,
            width: "100%",
            padding: 8,
            borderRadius: 6,
          }}
        />
        <button
          type="submit"
          style={{
            width: "100%",
            padding: 10,
            borderRadius: 6,
            background: "#6366f1",
            color: "#fff",
            fontWeight: "bold",
            border: "none",
            marginBottom: 8,
            transition: "background 0.2s",
          }}
        >
          Update Email
        </button>
      </form>
      <form
        onSubmit={handlePasswordUpdate}
        style={{ marginBottom: "1.5rem" }}
      >
        <h3 style={{ marginBottom: 8 }}>Change Password</h3>
        <input
          type="password"
          placeholder="Current Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            marginBottom: 8,
            width: "100%",
            padding: 8,
            borderRadius: 6,
          }}
        />
        <input
          type="password"
          placeholder="New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          style={{
            marginBottom: 8,
            width: "100%",
            padding: 8,
            borderRadius: 6,
          }}
        />
        <button
          type="submit"
          style={{
            width: "100%",
            padding: 10,
            borderRadius: 6,
            background: "#14b8a6",
            color: "#fff",
            fontWeight: "bold",
            border: "none",
            marginBottom: 8,
            transition: "background 0.2s",
          }}
        >
          Update Password
        </button>
      </form>
      <button
        onClick={() => setShowDeleteModal(true)}
        style={{
          width: "100%",
          padding: 10,
          borderRadius: 6,
          background: "#ef4444",
          color: "#fff",
          fontWeight: "bold",
          border: "none",
          marginBottom: 8,
          transition: "background 0.2s",
        }}
      >
        Delete Account
      </button>
      <button
        onClick={logout}
        style={{
          width: "100%",
          padding: 10,
          borderRadius: 6,
          background: "#334155",
          color: "#fff",
          fontWeight: "bold",
          border: "none",
          marginBottom: 8,
          transition: "background 0.2s",
        }}
      >
        Logout
      </button>
      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.6)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "#fff",
              color: "#1e293b",
              borderRadius: 12,
              padding: 32,
              boxShadow: "0 2px 16px rgba(0,0,0,0.2)",
              minWidth: 320,
              textAlign: "center",
            }}
          >
            <h3 style={{ marginBottom: 16 }}>
              Are you sure you want to delete your account?
            </h3>
            <button
              onClick={handleDeleteAccount}
              style={{
                padding: "10px 24px",
                borderRadius: 6,
                background: "#ef4444",
                color: "#fff",
                fontWeight: "bold",
                border: "none",
                marginRight: 12,
                transition: "background 0.2s",
              }}
            >
              Yes, Delete
            </button>
            <button
              onClick={() => setShowDeleteModal(false)}
              style={{
                padding: "10px 24px",
                borderRadius: 6,
                background: "#334155",
                color: "#fff",
                fontWeight: "bold",
                border: "none",
                transition: "background 0.2s",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
