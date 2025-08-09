import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import html2canvas from "html2canvas";
import "./Tasks.css";

const Tasks = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState("");
  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editDate, setEditDate] = useState("");
  const [recurrence, setRecurrence] = useState("none");
  const [editRecurrence, setEditRecurrence] = useState("none");
  const taskSectionRef = useRef(null);
  const [screenshotUrl, setScreenshotUrl] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    const storedTasks = JSON.parse(localStorage.getItem("focusflowTasks")) || [];
    // Always use user.email from context
    const userTasks = storedTasks.filter(task => task.userEmail === user.email);
    setTasks(userTasks);
  }, [user, navigate]);

  const saveTasksToStorage = (newTasks) => {
    if (!user) return;
    const allTasks = JSON.parse(localStorage.getItem("focusflowTasks")) || [];
    const otherUsersTasks = allTasks.filter(t => t.userEmail !== user.email);
    localStorage.setItem("focusflowTasks", JSON.stringify([...otherUsersTasks, ...newTasks]));
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!title || !date) {
      toast.error("Please enter title and date");
      return;
    }
    const newTask = {
      id: Date.now(),
      title,
      desc,
      date,
      recurrence,
      userEmail: user.email,
      completed: false
    };
    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    saveTasksToStorage(updatedTasks);
    setTitle("");
    setDesc("");
    setDate("");
    setRecurrence("none");
  };

  const deleteTask = (id) => {
    const updatedTasks = tasks.filter(task => task.id !== id);
    setTasks(updatedTasks);
    saveTasksToStorage(updatedTasks);
  };

  // Mark task as completed
  const completeTask = (id) => {
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, completed: true } : task
    );
    setTasks(updatedTasks);
    saveTasksToStorage(updatedTasks);
    toast.success("Task marked as completed!");
  };

  // Edit task logic
  const startEditTask = (task) => {
    setEditId(task.id);
    setEditTitle(task.title);
    setEditDesc(task.desc);
    setEditDate(task.date);
    setEditRecurrence(task.recurrence || "none");
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditTitle("");
    setEditDesc("");
    setEditDate("");
    setEditRecurrence("none");
  };

  const saveEditTask = (e) => {
    e.preventDefault();
    if (!editTitle || !editDate) {
      toast.error("Please enter title and date");
      return;
    }
    const updatedTasks = tasks.map(task =>
      task.id === editId
        ? { ...task, title: editTitle, desc: editDesc, date: editDate, recurrence: editRecurrence }
        : task
    );
    setTasks(updatedTasks);
    saveTasksToStorage(updatedTasks);
    toast.success("Task updated!");
    cancelEdit();
  };

  // Screenshot logic
  const handleScreenshot = async () => {
    if (taskSectionRef.current) {
      const canvas = await html2canvas(taskSectionRef.current);
      const imgData = canvas.toDataURL("image/png");
      setScreenshotUrl(imgData);
      localStorage.setItem("focusflowTaskScreenshot", imgData);
      toast.success("Screenshot saved!");
    }
  };

  // Helper to get status class for each task
  const getTaskStatusClass = (task) => {
    if (task.completed) return "completed";
    const today = new Date().toISOString().split("T")[0];
    if (task.date < today) return "overdue";
    if (task.date === today) return "today";
    return "future";
  };

  return (
    <div className="tasks-container" ref={taskSectionRef}>
      <h1>Your Tasks</h1>
      <button onClick={handleScreenshot} style={{ marginBottom: 16, background: '#6366f1', color: '#fff', padding: '8px 18px', borderRadius: 6, border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
        📸 Snap & Share
      </button>

      <form className="task-form" onSubmit={addTask}>
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Task description (optional)"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <select value={recurrence} onChange={e => setRecurrence(e.target.value)} style={{ marginBottom: 12, padding: 8, borderRadius: 6, border: '1px solid #ddd' }}>
          <option value="none">No Recurrence</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
        <button type="submit">Add Task</button>
      </form>

      <div className="task-list">
        {tasks.length === 0 ? (
          <p>No tasks yet. Add one above! ✅</p>
        ) : (
          tasks.map(task => (
            <div key={task.id} className={`task-card ${getTaskStatusClass(task)}`}>
              {editId === task.id ? (
                <form onSubmit={saveEditTask} style={{ marginBottom: 8, background: '#f3f4f6', borderRadius: 10, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                  <label style={{ display: 'block', marginBottom: 6, fontWeight: 'bold' }}>Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    placeholder="Task title"
                    style={{ marginBottom: 12, width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ddd' }}
                  />
                  <label style={{ display: 'block', marginBottom: 6, fontWeight: 'bold' }}>Description</label>
                  <textarea
                    value={editDesc}
                    onChange={e => setEditDesc(e.target.value)}
                    placeholder="Task description"
                    style={{ marginBottom: 12, width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ddd' }}
                  />
                  <label style={{ display: 'block', marginBottom: 6, fontWeight: 'bold' }}>Due Date</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={e => setEditDate(e.target.value)}
                    style={{ marginBottom: 12, width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ddd' }}
                  />
                  <label style={{ display: 'block', marginBottom: 6, fontWeight: 'bold' }}>Recurrence</label>
                  <select value={editRecurrence} onChange={e => setEditRecurrence(e.target.value)} style={{ marginBottom: 16, padding: 8, borderRadius: 6, border: '1px solid #ddd' }}>
                    <option value="none">No Recurrence</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="submit" style={{ background: '#6366f1', color: '#fff', padding: '8px 18px', borderRadius: 6, border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Save</button>
                    <button type="button" onClick={cancelEdit} style={{ background: '#ef4444', color: '#fff', padding: '8px 18px', borderRadius: 6, border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Cancel</button>
                  </div>
                </form>
              ) : (
                <>
                  <h3>{task.title} {task.completed && <span style={{ color: '#22c55e', marginLeft: 8 }}>✔️</span>}</h3>
                  <p>{task.desc || "No description"}</p>
                  <small>Due: {task.date}</small><br />
                  {task.recurrence && task.recurrence !== "none" && (
                    <small style={{ color: '#6366f1' }}>Repeats: {task.recurrence.charAt(0).toUpperCase() + task.recurrence.slice(1)}</small>
                  )}
                  <button onClick={() => deleteTask(task.id)}>Delete</button>
                  <button onClick={() => startEditTask(task)} style={{ marginLeft: 8 }}>Edit</button>
                  {!task.completed && (
                    <button onClick={() => completeTask(task.id)} style={{ marginLeft: 8, background: '#22c55e', color: '#fff' }}>Complete</button>
                  )}
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Tasks;
