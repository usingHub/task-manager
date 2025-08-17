"use client";

import { useEffect, useState } from "react";

interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
}

export default function TasksPage() {
  const API_BASE = "http://localhost:8000/api/tasks"; // use localhost for consistency

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create form state
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  // Edit modal state
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/?format=json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setTasks(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Create new task
  const createTask = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) {
      return alert("Please enter a title");
    }
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          description: newDescription.trim(),
          completed: false,
        }),
      });
      if (!res.ok) throw new Error("Create failed");
      setNewTitle("");
      setNewDescription("");
      await fetchTasks();
    } catch (err) {
      console.error(err);
      alert("Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  // Toggle completion
  const toggleTaskCompletion = async (id: number, completed: boolean) => {
    try {
      await fetch(`${API_BASE}/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !completed }),
      });
      fetchTasks();
    } catch (err) {
      console.error(err);
      alert("Failed to update task");
    }
  };

  // Delete
  const deleteTask = async (id: number) => {
    if (!confirm("Delete this task?")) return;
    try {
      const res = await fetch(`${API_BASE}/${id}/`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      fetchTasks();
    } catch (err) {
      console.error(err);
      alert("Failed to delete task");
    }
  };

  // Start editing (open modal)
  const startEditing = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title ?? "");
    setEditDescription(task.description ?? "");
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingTask(null);
    setEditTitle("");
    setEditDescription("");
  };

  // Save edited task
  const saveEdit = async () => {
    if (!editingTask) return;
    try {
      const res = await fetch(`${API_BASE}/${editingTask.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle, description: editDescription }),
      });
      if (!res.ok) throw new Error("Update failed");
      await fetchTasks();
      cancelEditing();
    } catch (err) {
      console.error(err);
      alert("Failed to update task");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">Tasks</h1>

      {/* Create Task Form */}
      <form
        onSubmit={createTask}
        className="w-full max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6 mb-6"
      >
        <h2 className="text-lg font-semibold mb-3">Add a Task</h2>

        <input
          type="text"
          placeholder="Title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />

        <textarea
          placeholder="Description (optional)"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-3"
          rows={3}
        />

        <div className="flex justify-end gap-3">
          <button
            type="submit"
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? "Saving..." : "Add Task"}
          </button>
        </div>
      </form>

      {/* Loading / Error */}
      <div className="max-w-2xl mx-auto mb-4">
        {loading && <div className="text-sm text-gray-600">Loading...</div>}
        {error && <div className="text-sm text-red-500">{error}</div>}
      </div>

      {/* Task List */}
      <ul className="space-y-4 max-w-2xl mx-auto">
        {tasks.length === 0 && !loading ? (
          <li className="text-center text-gray-600">No tasks found.</li>
        ) : (
          tasks.map((task) => (
            <li
              key={task.id}
              className="flex justify-between items-start p-4 bg-white shadow rounded-lg"
            >
              <div className="flex items-start gap-3 w-full">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTaskCompletion(task.id, task.completed)}
                  className="h-5 w-5 mt-1"
                />
                <div className="w-full">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3
                        className={`text-lg font-semibold ${
                          task.completed ? "line-through text-gray-400" : ""
                        }`}
                      >
                        {task.title}
                      </h3>
                      <p className="text-gray-600 mt-1">{task.description}</p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <button
                        onClick={() => startEditing(task)}
                        className="text-blue-500 hover:text-blue-700 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))
        )}
      </ul>

      {/* Edit Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h2 className="text-xl font-semibold mb-4">Edit Task</h2>

            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            />

            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
              rows={4}
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={cancelEditing}
                className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
