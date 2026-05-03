"use client";
import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const STATUS_COLS = [
  { id: "TODO", label: "To Do", color: "from-blue-500/20 to-blue-600/10", border: "border-blue-500/30", badge: "bg-blue-500/20 text-blue-300", icon: "📋" },
  { id: "IN_PROGRESS", label: "In Progress", color: "from-amber-500/20 to-amber-600/10", border: "border-amber-500/30", badge: "bg-amber-500/20 text-amber-300", icon: "⚡" },
  { id: "DONE", label: "Done", color: "from-emerald-500/20 to-emerald-600/10", border: "border-emerald-500/30", badge: "bg-emerald-500/20 text-emerald-300", icon: "✅" },
];

function TaskCard({ task, overlay }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "DONE";

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: "task", status: task.status },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const inner = (
    <div
      className={`group rounded-xl border bg-gray-900/80 p-4 transition-all hover:bg-gray-800/80 ${
        isOverdue ? "border-red-500/50 shadow-red-500/10 shadow-lg" : "border-white/10"
      } ${overlay ? "shadow-2xl shadow-violet-500/20 rotate-2 scale-105" : ""}`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold text-white leading-snug">{task.title}</h4>
        {isOverdue && (
          <span className="shrink-0 rounded-md bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-400 uppercase tracking-wider animate-pulse">
            Overdue
          </span>
        )}
      </div>
      {task.description && (
        <p className="mb-3 text-xs text-gray-500 line-clamp-2">{task.description}</p>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {task.assignee && (
            <span className="flex items-center gap-1 text-[11px] text-gray-400">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 text-[9px] font-bold text-white">
                {task.assignee.name?.charAt(0).toUpperCase()}
              </span>
              {task.assignee.name}
            </span>
          )}
        </div>
        {task.dueDate && (
          <span className={`text-[10px] ${isOverdue ? "text-red-400" : "text-gray-500"}`}>
            {new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
        )}
      </div>
    </div>
  );

  if (overlay) return inner;

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
      {inner}
    </div>
  );
}

/* Droppable wrapper for each column — this is what makes cross-column drops work */
function DroppableColumn({ col, children }) {
  const { setNodeRef, isOver } = useDroppable({
    id: col.id,
    data: { type: "column", status: col.id },
  });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl border ${col.border} bg-gradient-to-b ${col.color} p-4 transition-all duration-200 ${
        isOver ? "ring-2 ring-violet-500/50 scale-[1.02]" : ""
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{col.icon}</span>
          <h3 className="text-sm font-bold text-white">{col.label}</h3>
        </div>
      </div>
      <div className="flex flex-col gap-3 min-h-[120px]">
        {children}
      </div>
    </div>
  );
}

export default function KanbanBoard({ tasks: initialTasks, onStatusChange }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const getTasksByStatus = (status) => tasks.filter((t) => t.status === status);
  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  function findColumnForItem(itemId) {
    // Check if itemId is a column ID directly
    if (STATUS_COLS.some((c) => c.id === itemId)) return itemId;
    // Otherwise find which column the task belongs to
    const task = tasks.find((t) => t.id === itemId);
    return task?.status || null;
  }

  function handleDragStart(event) {
    setActiveId(event.active.id);
  }

  function handleDragOver(event) {
    const { active, over } = event;
    if (!over) return;

    const activeStatus = findColumnForItem(active.id);
    const overStatus = findColumnForItem(over.id);

    if (!activeStatus || !overStatus || activeStatus === overStatus) return;

    // Move task to the new column
    setTasks((prev) =>
      prev.map((t) => (t.id === active.id ? { ...t, status: overStatus } : t))
    );
  }

  async function handleDragEnd(event) {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const task = tasks.find((t) => t.id === active.id);
    if (!task) return;

    // Find original status to check if it changed
    const original = initialTasks.find((t) => t.id === active.id);
    if (original && original.status !== task.status) {
      try {
        const res = await fetch(`/api/tasks/${task.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: task.status }),
        });
        if (!res.ok) throw new Error("Failed to update");
        onStatusChange?.(task.id, task.status);
      } catch {
        // Revert on failure
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? { ...t, status: original.status } : t))
        );
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {STATUS_COLS.map((col) => {
          const colTasks = getTasksByStatus(col.id);
          return (
            <SortableContext
              key={col.id}
              id={col.id}
              items={colTasks.map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              <DroppableColumn col={col}>
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${col.badge} self-end -mt-3 mb-1`}>
                  {colTasks.length}
                </span>
                {colTasks.length === 0 && (
                  <div className="flex h-24 items-center justify-center rounded-xl border-2 border-dashed border-white/10 text-xs text-gray-600">
                    Drop tasks here
                  </div>
                )}
                {colTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </DroppableColumn>
            </SortableContext>
          );
        })}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
