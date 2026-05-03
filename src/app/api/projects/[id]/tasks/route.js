import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET /api/projects/[id]/tasks – list tasks for a project
export async function GET(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const tasks = await prisma.task.findMany({
    where: { projectId: id },
    include: { assignee: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(tasks);
}

// POST /api/projects/[id]/tasks – create task (ADMIN owner only)
export async function POST(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (project.adminId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden: Only the project admin can create tasks" }, { status: 403 });
  }

  const { title, description, dueDate, assigneeId, status } = await req.json();
  if (!title) return NextResponse.json({ error: "Task title is required" }, { status: 400 });

  const validStatuses = ["TODO", "IN_PROGRESS", "DONE"];
  const taskStatus = validStatuses.includes(status) ? status : "TODO";

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: taskStatus,
      dueDate: dueDate ? new Date(dueDate) : null,
      projectId: id,
      assigneeId: assigneeId || null,
    },
    include: { assignee: { select: { id: true, name: true } } },
  });

  return NextResponse.json(task, { status: 201 });
}
