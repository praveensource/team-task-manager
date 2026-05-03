"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ProjectsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetchProjects();
  }, [status]);

  function fetchProjects() {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) => { setProjects(data); setLoading(false); })
      .catch(() => setLoading(false));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setForm({ name: "", description: "" });
        setShowCreate(false);
        fetchProjects();
      }
    } finally {
      setCreating(false);
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Projects</h1>
          <p className="mt-1 text-sm text-gray-500">
            {isAdmin ? "Manage your projects and teams" : "View your assigned projects"}
          </p>
        </div>
        {isAdmin && (
          <button
            id="create-project-btn"
            onClick={() => setShowCreate(!showCreate)}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition hover:shadow-violet-500/40"
          >
            + New Project
          </button>
        )}
      </div>

      {/* Create Project Form */}
      {showCreate && (
        <div className="mb-8 glass-card p-6">
          <h3 className="mb-4 text-lg font-bold text-white">Create New Project</h3>
          <form onSubmit={handleCreate} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-medium text-gray-400">Project Name</label>
              <input
                id="project-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500/50"
                placeholder="My Awesome Project"
              />
            </div>
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-medium text-gray-400">Description</label>
              <input
                id="project-description"
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500/50"
                placeholder="Brief description (optional)"
              />
            </div>
            <button
              id="submit-project"
              type="submit"
              disabled={creating}
              className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
            >
              {creating ? "Creating…" : "Create"}
            </button>
          </form>
        </div>
      )}

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center py-20 text-center">
          <span className="mb-3 text-5xl">📂</span>
          <p className="text-lg font-medium text-gray-400">No projects yet</p>
          <p className="mt-1 text-sm text-gray-600">
            {isAdmin ? "Create your first project to get started" : "You haven't been added to any projects yet"}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group glass-card p-6 transition hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 text-lg transition group-hover:from-violet-500/30 group-hover:to-indigo-500/30">
                  📁
                </div>
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-medium text-gray-400">
                  {project._count?.tasks || 0} tasks
                </span>
              </div>
              <h3 className="text-lg font-bold text-white transition group-hover:text-violet-300">
                {project.name}
              </h3>
              {project.description && (
                <p className="mt-1 text-sm text-gray-500 line-clamp-2">{project.description}</p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                <span className="text-xs text-gray-600">by {project.admin?.name}</span>
                <span className="text-xs text-gray-600">{project._count?.members || 0} members</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
