"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/tasks")
      .then((r) => r.json())
      .then((data) => { setTasks(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [status]);

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  const now = new Date();
  const todo = tasks.filter((t) => t.status === "TODO");
  const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS");
  const done = tasks.filter((t) => t.status === "DONE");
  const overdue = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < now && t.status !== "DONE");

  const stats = [
    { label: "Total Tasks", value: tasks.length, icon: "📊", gradient: "from-violet-500/20 to-violet-600/10", border: "border-violet-500/30" },
    { label: "To Do", value: todo.length, icon: "📋", gradient: "from-blue-500/20 to-blue-600/10", border: "border-blue-500/30" },
    { label: "In Progress", value: inProgress.length, icon: "⚡", gradient: "from-amber-500/20 to-amber-600/10", border: "border-amber-500/30" },
    { label: "Done", value: done.length, icon: "✅", gradient: "from-emerald-500/20 to-emerald-600/10", border: "border-emerald-500/30" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          Welcome back, <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">{session?.user?.name}</span>
        </h1>
        <p className="mt-1 text-sm text-gray-500">Here&apos;s your task overview for today</p>
      </div>

      {/* Stats Grid */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl border ${s.border} bg-gradient-to-br ${s.gradient} p-5`}>
            <div className="mb-2 text-2xl">{s.icon}</div>
            <p className="text-3xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Overdue Tasks Alert */}
      {overdue.length > 0 && (
        <div className="mb-8 rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 to-red-600/5 p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className="text-xl">🚨</span>
            <h2 className="text-lg font-bold text-red-400">Overdue Tasks ({overdue.length})</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {overdue.map((task) => (
              <Link
                key={task.id}
                href={`/projects/${task.project?.id}`}
                className="group rounded-xl border border-red-500/20 bg-red-500/5 p-4 transition hover:border-red-500/40 hover:bg-red-500/10"
              >
                <h4 className="text-sm font-semibold text-white group-hover:text-red-300">{task.title}</h4>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-gray-500">{task.project?.name}</span>
                  <span className="text-[10px] font-medium text-red-400">
                    Due {new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent Tasks */}
      <div className="glass-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="text-lg font-bold text-white">All Tasks</h2>
          <Link href="/projects" className="text-xs font-medium text-violet-400 transition hover:text-violet-300">
            View Projects →
          </Link>
        </div>
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="mb-3 text-4xl">📭</span>
            <p className="text-sm text-gray-500">No tasks assigned yet</p>
            {session?.user?.role === "ADMIN" && (
              <Link href="/projects" className="mt-3 text-xs font-medium text-violet-400 hover:text-violet-300">
                Create a project to get started →
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {tasks.map((task) => {
              const isOverdue = task.dueDate && new Date(task.dueDate) < now && task.status !== "DONE";
              const statusMap = {
                TODO: { cls: "bg-blue-500/20 text-blue-300", label: "To Do" },
                IN_PROGRESS: { cls: "bg-amber-500/20 text-amber-300", label: "In Progress" },
                DONE: { cls: "bg-emerald-500/20 text-emerald-300", label: "Done" },
              };
              const st = statusMap[task.status];
              return (
                <Link
                  key={task.id}
                  href={`/projects/${task.project?.id}`}
                  className="flex items-center justify-between px-6 py-4 transition hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-4">
                    <div className={`h-2 w-2 rounded-full ${isOverdue ? "bg-red-500 animate-pulse" : task.status === "DONE" ? "bg-emerald-500" : task.status === "IN_PROGRESS" ? "bg-amber-500" : "bg-blue-500"}`} />
                    <div>
                      <p className="text-sm font-medium text-white">{task.title}</p>
                      <p className="text-xs text-gray-500">{task.project?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {isOverdue && (
                      <span className="rounded-md bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400 uppercase">overdue</span>
                    )}
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${st.cls}`}>
                      {st.label}
                    </span>
                    {task.dueDate && (
                      <span className="hidden text-xs text-gray-600 sm:block">
                        {new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
