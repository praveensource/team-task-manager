import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// PATCH /api/tasks/[id] – update task status (or full edit for admin)
export async function PATCH(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const task = await prisma.task.findUnique({
    where: { id },
    include: { project: true },
  });

  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });

  const { id: userId, role } = session.user;
  const isAdmin = task.project.adminId === userId;
  const isAssignee = task.assigneeId === userId;

  if (!isAdmin && !isAssignee) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const validStatuses = ["TODO", "IN_PROGRESS", "DONE"];

  // Members can only update status
  if (!isAdmin && role !== "ADMIN") {
    if (!body.status || !validStatuses.includes(body.status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    const updated = await prisma.task.update({
      where: { id },
      data: { status: body.status },
      include: { assignee: { select: { id: true, name: true } } },
    });
    return NextResponse.json(updated);
  }

  // Admins can update everything
  const data = {};
  if (body.title) data.title = body.title;
  if (body.description !== undefined) data.description = body.description;
  if (body.status && validStatuses.includes(body.status)) data.status = body.status;
  if (body.dueDate !== undefined) data.dueDate = body.dueDate ? new Date(body.dueDate) : null;
  if (body.assigneeId !== undefined) data.assigneeId = body.assigneeId || null;

  const updated = await prisma.task.update({
    where: { id },
    data,
    include: { assignee: { select: { id: true, name: true } } },
  });

  return NextResponse.json(updated);
}

// DELETE /api/tasks/[id] – delete task (project admin only)
export async function DELETE(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const task = await prisma.task.findUnique({
    where: { id },
    include: { project: true },
  });

  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  if (task.project.adminId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.task.delete({ where: { id } });
  return NextResponse.json({ message: "Task deleted" });
}
