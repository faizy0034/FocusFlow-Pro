import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import "./home.css";

const features = [
  { icon: "📝", title: "Task Management", desc: "Organize your daily tasks and stay productive." },
  { icon: "⏰", title: "Reminders", desc: "Never miss a deadline with smart reminders." },
  { icon: "📊", title: "Progress Tracking", desc: "Visualize your achievements and stay motivated." },
];

const QUOTES = [
  "Success is the sum of small efforts, repeated day in and day out.",
  "The secret of getting ahead is getting started.",
  "Focus on being productive instead of busy.",
  "Don’t watch the clock; do what it does. Keep going.",
  "It’s not about having time. It’s about making time.",
  "Small steps every day lead to big results.",
  "Productivity is never an accident."
];

const Home = () => {
  const [taskScreenshot, setTaskScreenshot] = useState(null);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const { user } = useAuth();

  // Milestone logic
  const getMilestones = (completedCount) => {
    const milestones = [];
    if (completedCount >= 10) milestones.push('10 Tasks Completed');
    if (completedCount >= 25) milestones.push('25 Tasks Completed');
    if (completedCount >= 50) milestones.push('50 Tasks Completed');
    if (completedCount >= 100) milestones.push('100 Tasks Completed');
    return milestones;
  };
  let completedCount = 0;
  let milestones = [];
  if (user) {
    const tasks = JSON.parse(localStorage.getItem("focusflowTasks")) || [];
    completedCount = tasks.filter(t => t.userEmail === user.email && t.completed).length;
    milestones = getMilestones(completedCount);
  }

  useEffect(() => {
    const imgData = localStorage.getItem("focusflowTaskScreenshot");
    if (imgData) setTaskScreenshot(imgData);
    const interval = setInterval(() => {
      setQuoteIdx(q => (q + 1) % QUOTES.length);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  // Share screenshot (Web Share API)
  const handleShareScreenshot = () => {
    if (navigator.share && taskScreenshot) {
      fetch(taskScreenshot)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], "tasks.png", { type: "image/png" });
          navigator.share({
            title: "My FocusFlow Tasks",
            text: "Check out my productivity!",
            files: [file]
          });
        });
    } else {
      alert("Web Share not supported or no screenshot available.");
    }
  };

  return (
    <div className="home-container">
      <section className="hero" style={{ background: "linear-gradient(135deg,#14b8a6,#6366f1)", borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.2)", margin: "2rem auto", maxWidth: 700, position: 'relative', overflow: 'hidden' }}>
        <motion.h1 initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} style={{ fontSize: "2.8rem", fontWeight: "bold", color: "#fff", marginBottom: "1rem" }}>
          Stay Focused. Get More Done.
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }} style={{ fontSize: "1.2rem", color: "#e0e7ff", marginBottom: "2rem" }}>
          FocusFlow helps you manage tasks effortlessly so you can achieve your goals faster.
        </motion.p>
        <div className="cta-buttons">
          <Link to="/signup" className="btn primary-btn" style={{ marginRight: 12 }}>
            Get Started
          </Link>
          <Link to="/login" className="btn secondary-btn">
            Login
          </Link>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.5 }} style={{ position: 'absolute', right: 24, bottom: 24, fontSize: 48, color: '#fff', opacity: 0.15 }}>
          🎯
        </motion.div>
      </section>
      <section style={{ display: "flex", justifyContent: "center", gap: "2rem", margin: "2rem 0", flexWrap: "wrap" }}>
        {features.map(f => (
          <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} style={{ background: "#fff", color: "#1e293b", borderRadius: 12, boxShadow: "0 2px 12px rgba(0,0,0,0.08)", padding: "1.5rem", minWidth: 220, textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>{f.icon}</div>
            <div style={{ fontWeight: "bold", fontSize: 18 }}>{f.title}</div>
            <div style={{ fontSize: 14, opacity: 0.8 }}>{f.desc}</div>
          </motion.div>
        ))}
      </section>
      <section style={{ textAlign: "center", margin: "2rem 0" }}>
        <motion.blockquote initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }} style={{ fontStyle: "italic", color: "#6366f1", fontSize: 18, minHeight: 40 }}>
          {QUOTES[quoteIdx]}
        </motion.blockquote>
      </section>
      {milestones.length > 0 && (
        <section style={{ textAlign: "center", margin: "2rem 0" }}>
          <h3 style={{ color: '#22c55e', marginBottom: 8 }}>Your Milestones</h3>
          {milestones.map(m => (
            <span key={m} style={{ background: '#22c55e', color: '#fff', borderRadius: 12, padding: '4px 12px', marginRight: 8, fontWeight: 'bold', fontSize: 13 }}>🏅 {m}</span>
          ))}
        </section>
      )}
      {taskScreenshot && (
        <section style={{ textAlign: "center", margin: "2rem 0" }}>
          <h2 style={{ color: '#6366f1', marginBottom: 12 }}>See Your Productivity in Action!</h2>
          <img src={taskScreenshot} alt="Your Tasks Preview" style={{ maxWidth: 500, borderRadius: 16, boxShadow: '0 4px 24px rgba(99,102,241,0.2)', border: '3px solid #6366f1', marginBottom: 16, transition: 'box-shadow 0.3s' }} />
          <p style={{ color: '#64748b', fontSize: 16, marginBottom: 16 }}>
            This is a real snapshot of your tasks. Stay organized and motivated every day!
          </p>
          <button onClick={handleShareScreenshot} style={{ background: '#6366f1', color: '#fff', padding: '8px 18px', borderRadius: 6, border: 'none', fontWeight: 'bold', cursor: 'pointer', marginBottom: 8 }}>
            Share My Screenshot
          </button>
          <Link to="/signup" className="btn primary-btn" style={{ fontWeight: 'bold', fontSize: 18, padding: '0.8rem 2rem', borderRadius: 30 }}>
            Try It Now
          </Link>
        </section>
      )}
    </div>
  );
};

export default Home;
