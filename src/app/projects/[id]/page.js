"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import KanbanBoard from "@/components/KanbanBoard";

export default function ProjectDetailPage({ params }) {
  const { id } = use(params);
  const { data: session, status } = useSession();
  const router = useRouter();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", dueDate: "", assigneeId: "" });
  const [memberEmail, setMemberEmail] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetchProject();
  }, [status, id]);

  function fetchProject() {
    fetch(`/api/projects/${id}`)
      .then((r) => r.json())
      .then((data) => { setProject(data); setLoading(false); })
      .catch(() => setLoading(false));
  }

  async function handleAddTask(e) {
    e.preventDefault();
    const res = await fetch(`/api/projects/${id}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(taskForm),
    });
    if (res.ok) {
      setTaskForm({ title: "", description: "", dueDate: "", assigneeId: "" });
      setShowAddTask(false);
      fetchProject();
    }
  }

  async function handleAddMember(e) {
    e.preventDefault();
    setMsg("");
    const res = await fetch(`/api/projects/${id}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: memberEmail }),
    });
    const data = await res.json();
    if (res.ok) {
      setMemberEmail("");
      setMsg(data.message);
      fetchProject();
    } else {
      setMsg(data.error);
    }
  }

  async function handleRemoveMember(userId) {
    await fetch(`/api/projects/${id}/members`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    fetchProject();
  }

  async function handleDeleteTask(taskId) {
    await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    fetchProject();
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!project || project.error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Project not found or access denied.</p>
      </div>
    );
  }

  const isOwner = project.adminId === session?.user?.id;
  const allMembers = [project.admin, ...(project.members || [])];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Project Header */}
      <div className="mb-8">
        <button onClick={() => router.push("/projects")} className="mb-4 text-xs text-gray-500 transition hover:text-white">
          ← Back to Projects
        </button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{project.name}</h1>
            {project.description && <p className="mt-1 text-sm text-gray-500">{project.description}</p>}
            <p className="mt-1 text-xs text-gray-600">Admin: {project.admin?.name}</p>
          </div>
          {isOwner && (
            <div className="flex gap-2">
              <button
                id="add-member-btn"
                onClick={() => { setShowAddMember(!showAddMember); setShowAddTask(false); }}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/10"
              >
                + Member
              </button>
              <button
                id="add-task-btn"
                onClick={() => { setShowAddTask(!showAddTask); setShowAddMember(false); }}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition hover:shadow-violet-500/40"
              >
                + Task
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Member Form */}
      {showAddMember && isOwner && (
        <div className="mb-6 glass-card p-6">
          <h3 className="mb-3 text-sm font-bold text-white">Add Team Member</h3>
          <form onSubmit={handleAddMember} className="flex gap-3">
            <input
              id="member-email"
              type="email"
              required
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              placeholder="Enter member's email"
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-violet-500/50"
            />
            <button type="submit" className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500">
              Add
            </button>
          </form>
          {msg && <p className="mt-2 text-xs text-gray-400">{msg}</p>}
          {/* Current Members */}
          <div className="mt-4 flex flex-wrap gap-2">
            {project.members?.map((m) => (
              <div key={m.id} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 text-[10px] font-bold text-white">
                  {m.name?.charAt(0).toUpperCase()}
                </span>
                <span className="text-xs text-gray-300">{m.name}</span>
                <button onClick={() => handleRemoveMember(m.id)} className="ml-1 text-xs text-red-400 hover:text-red-300">×</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Task Form */}
      {showAddTask && isOwner && (
        <div className="mb-6 glass-card p-6">
          <h3 className="mb-3 text-sm font-bold text-white">Create New Task</h3>
          <form onSubmit={handleAddTask} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-gray-400">Title *</label>
              <input
                id="task-title"
                type="text"
                required
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-violet-500/50"
                placeholder="Task title"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Description</label>
              <input
                id="task-description"
                type="text"
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-violet-500/50"
                placeholder="Brief description"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Due Date</label>
              <input
                id="task-duedate"
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-violet-500/50 [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Assign To</label>
              <select
                id="task-assignee"
                value={taskForm.assigneeId}
                onChange={(e) => setTaskForm({ ...taskForm, assigneeId: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-violet-500/50 [&>option]:bg-gray-900"
              >
                <option value="">Unassigned</option>
                {allMembers.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.email})</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                id="submit-task"
                type="submit"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Kanban Board */}
      {project.tasks?.length > 0 ? (
        <KanbanBoard tasks={project.tasks} onStatusChange={() => fetchProject()} />
      ) : (
        <div className="glass-card flex flex-col items-center justify-center py-20 text-center">
          <span className="mb-3 text-5xl">📝</span>
          <p className="text-lg font-medium text-gray-400">No tasks yet</p>
          <p className="mt-1 text-sm text-gray-600">
            {isOwner ? "Create your first task to see the Kanban board" : "No tasks have been assigned in this project"}
          </p>
        </div>
      )}
    </div>
  );
}
