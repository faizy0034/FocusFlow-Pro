import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./HomeUser.css";

function getInitials(email) {
  if (!email) return "U";
  return email[0].toUpperCase();
}

function showNativeNotification(title, body) {
  if ("Notification" in window) {
    if (Notification.permission === "granted") {
      new Notification(title, { body });
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          new Notification(title, { body });
        }
      });
    }
  }
}

const QUOTES = [
  "Success is the sum of small efforts, repeated day in and day out.",
  "The secret of getting ahead is getting started.",
  "Focus on being productive instead of busy.",
  "Don’t watch the clock; do what it does. Keep going.",
  "It’s not about having time. It’s about making time.",
  "Small steps every day lead to big results.",
  "Productivity is never an accident."
];

function getStreak(tasks) {
  // Count consecutive days with at least one completed task
  const completedDates = tasks.filter(t => t.completed).map(t => t.date);
  const uniqueDates = Array.from(new Set(completedDates)).sort().reverse();
  let streak = 0;
  let today = new Date();
  for (let i = 0; i < uniqueDates.length; i++) {
    const date = new Date(uniqueDates[i]);
    if (
      date.toISOString().split('T')[0] === today.toISOString().split('T')[0]
    ) {
      streak++;
      today.setDate(today.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function getMilestones(completedCount) {
  const milestones = [];
  if (completedCount >= 10) milestones.push('10 Tasks Completed');
  if (completedCount >= 25) milestones.push('25 Tasks Completed');
  if (completedCount >= 50) milestones.push('50 Tasks Completed');
  if (completedCount >= 100) milestones.push('100 Tasks Completed');
  return milestones;
}

const HomeUser = () => {
  const { user } = useAuth();
  const firstName = user?.email?.split("@")[0] || "User";
  const [tasks, setTasks] = useState([]);
  const [todayCount, setTodayCount] = useState(0);
  const [overdueCount, setOverdueCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Avatar logic for HomeUser
  const avatar = user?.avatar || null;
  const streak = getStreak(tasks);
  const milestones = getMilestones(completedCount);

  useEffect(() => {
    if (!user) return;
    const storedTasks = JSON.parse(localStorage.getItem("focusflowTasks")) || [];
    // Always use user.email from context
    const userTasks = storedTasks.filter(task => task.userEmail === user.email);
    setTasks(userTasks);
    const today = new Date().toISOString().split("T")[0];
    setTodayCount(userTasks.filter(task => task.date === today).length);
    setOverdueCount(userTasks.filter(task => task.date < today).length);
    setCompletedCount(userTasks.filter(task => task.completed).length);

    // Reminder notifications
    const todayTasks = userTasks.filter(task => task.date === today);
    const overdueTasks = userTasks.filter(task => task.date < today);
    if (todayTasks.length > 0) {
      showNativeNotification("FocusFlow Reminder", `You have ${todayTasks.length} task${todayTasks.length > 1 ? "s" : ""} due today!`);
      toast.info(`You have ${todayTasks.length} task${todayTasks.length > 1 ? "s" : ""} due today!`, { autoClose: 5000 });
    }
    if (overdueTasks.length > 0) {
      showNativeNotification("FocusFlow Reminder", `You have ${overdueTasks.length} overdue task${overdueTasks.length > 1 ? "s" : ""}!`);
      toast.warn(`You have ${overdueTasks.length} overdue task${overdueTasks.length > 1 ? "s" : ""}!`, { autoClose: 7000 });
    }
  }, [user]);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIdx(q => (q + 1) % QUOTES.length);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  // Share screenshot (Web Share API)
  const handleShareScreenshot = () => {
    const imgData = localStorage.getItem("focusflowTaskScreenshot");
    if (navigator.share && imgData) {
      fetch(imgData)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], "tasks.png", { type: "image/png" });
          navigator.share({
            title: "My FocusFlow Tasks",
            text: "Check out my productivity streak!",
            files: [file]
          });
        });
    } else {
      toast.info("Web Share not supported or no screenshot available.");
    }
  };

  return (
    <div className="homeuser-container" style={{ maxWidth: 900, margin: "2rem auto", borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.2)", background: "linear-gradient(135deg,#0f172a,#233153)", padding: "2.5rem 2rem" }}>
      <section className="welcome-section" style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 32 }}>
        <div className="profile-avatar" style={{ width: 80, height: 80, borderRadius: "50%", background: avatar ? `url(${avatar}) center/cover` : "#14b8a6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: "bold", boxShadow: "0 2px 8px rgba(20,184,166,0.2)", overflow: "hidden" }}>
          {!avatar && getInitials(user?.email)}
        </div>
        <div>
          <h1 style={{ fontSize: "2.2rem", fontWeight: "bold", marginBottom: 8 }}>
            Welcome back, <span style={{ color: "#ffeb3b" }}>{firstName}</span> 👋
          </h1>
          <p style={{ fontSize: "1.2rem", opacity: 0.9 }}>
            <span style={{ fontWeight: 500, color: '#fff' }}>{user?.email}</span><br />
            You have <strong>{todayCount}</strong> task{todayCount !== 1 ? "s" : ""} today.
          </p>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontWeight: 'bold', color: '#22c55e', marginBottom: 4 }}>Streak: {streak} day{streak !== 1 ? 's' : ''}</div>
            <div style={{ background: '#e0e7ff', borderRadius: 8, height: 16, width: 180, overflow: 'hidden', marginBottom: 8 }}>
              <div style={{ background: '#6366f1', height: '100%', width: `${Math.min(streak, 7) * 100 / 7}%`, borderRadius: 8, transition: 'width 0.5s' }}></div>
            </div>
            <small style={{ color: '#6366f1' }}>Keep completing tasks daily to grow your streak!</small>
          </div>
          {milestones.length > 0 && (
            <div style={{ marginTop: 10 }}>
              {milestones.map(m => (
                <span key={m} style={{ background: '#22c55e', color: '#fff', borderRadius: 12, padding: '4px 12px', marginRight: 8, fontWeight: 'bold', fontSize: 13 }}>🏅 {m}</span>
              ))}
            </div>
          )}
        </div>
      </section>
      <section style={{ textAlign: "center", marginTop: 16 }}>
        <blockquote style={{ fontStyle: "italic", color: "#ffeb3b", fontSize: 18, minHeight: 40 }}>
          {QUOTES[quoteIdx]}
        </blockquote>
      </section>
      <section className="stats-section" style={{ display: "flex", gap: "2rem", flexWrap: "wrap", justifyContent: "center", marginBottom: 32 }}>
        <div className="stat-card" style={{ background: "rgba(255,255,255,0.15)", borderRadius: "1rem", padding: "1.5rem", width: 250, textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2>📋 All Tasks</h2>
          <p>Total: {tasks.length}</p>
          <Link to="/tasks" className="stat-btn">Go to Tasks</Link>
        </div>
        <div className="stat-card" style={{ background: "rgba(255,255,255,0.15)", borderRadius: "1rem", padding: "1.5rem", width: 250, textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2>🗓 Today</h2>
          <p>{todayCount} Due Today</p>
          <Link to="/tasks" className="stat-btn">View Today</Link>
        </div>
        <div className="stat-card" style={{ background: "rgba(255,255,255,0.15)", borderRadius: "1rem", padding: "1.5rem", width: 250, textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2>⏰ Overdue</h2>
          <p>{overdueCount} Overdue</p>
          <Link to="/tasks" className="stat-btn">View Overdue</Link>
        </div>
        <div className="stat-card" style={{ background: "rgba(255,255,255,0.15)", borderRadius: "1rem", padding: "1.5rem", width: 250, textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2>✅ Completed</h2>
          <p>{completedCount} Completed</p>
          <Link to="/tasks" className="stat-btn">View Completed</Link>
        </div>
      </section>
      <section className="quick-links" style={{ textAlign: "center", marginTop: 32 }}>
        <Link to="/tasks" className="quick-btn" style={{ marginRight: 12 }}>+ Add New Task</Link>
        <Link to="/profile" className="quick-btn">Profile</Link>
      </section>
      <section style={{ textAlign: "center", marginTop: 32 }}>
        <button onClick={handleShareScreenshot} style={{ background: '#6366f1', color: '#fff', padding: '8px 18px', borderRadius: 6, border: 'none', fontWeight: 'bold', cursor: 'pointer', marginBottom: 8 }}>
          Share My Screenshot
        </button>
      </section>
    </div>
  );
};

export default HomeUser;
