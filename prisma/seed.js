const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  // Clean up
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // Create Admin
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@taskflow.com",
      password: await bcrypt.hash("admin123", 10),
      role: "ADMIN",
    },
  });

  // Create Members
  const member1 = await prisma.user.create({
    data: {
      name: "Alice Johnson",
      email: "alice@taskflow.com",
      password: await bcrypt.hash("member123", 10),
      role: "MEMBER",
    },
  });

  const member2 = await prisma.user.create({
    data: {
      name: "Bob Smith",
      email: "bob@taskflow.com",
      password: await bcrypt.hash("member123", 10),
      role: "MEMBER",
    },
  });

  // Create Project
  const project = await prisma.project.create({
    data: {
      name: "TaskFlow MVP",
      description: "Building the core task management features",
      adminId: admin.id,
      members: { connect: [{ id: member1.id }, { id: member2.id }] },
    },
  });

  // Create Tasks
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);

  const tasks = [
    { title: "Setup project scaffolding", description: "Initialize Next.js with all dependencies", status: "DONE", dueDate: yesterday, assigneeId: admin.id },
    { title: "Design database schema", description: "Define User, Project, and Task models", status: "DONE", dueDate: yesterday, assigneeId: admin.id },
    { title: "Implement authentication", description: "Setup NextAuth with credentials provider", status: "IN_PROGRESS", dueDate: nextWeek, assigneeId: member1.id },
    { title: "Build REST APIs", description: "Create CRUD endpoints for projects and tasks", status: "IN_PROGRESS", dueDate: nextWeek, assigneeId: member2.id },
    { title: "Create Kanban board", description: "Implement drag-and-drop using dnd-kit", status: "TODO", dueDate: nextWeek, assigneeId: member1.id },
    { title: "Write unit tests", description: "Add tests for critical API routes", status: "TODO", dueDate: yesterday, assigneeId: member2.id },
    { title: "Deploy to production", description: "Setup CI/CD and deploy to Vercel", status: "TODO", dueDate: nextWeek, assigneeId: null },
  ];

  for (const task of tasks) {
    await prisma.task.create({
      data: { ...task, projectId: project.id },
    });
  }

  console.log("✅ Database seeded successfully!");
  console.log(`
  🔐 Login Credentials:
  ─────────────────────
  Admin:   admin@taskflow.com / admin123
  Member1: alice@taskflow.com / member123
  Member2: bob@taskflow.com   / member123
  `);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
