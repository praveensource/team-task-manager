# 🚀 TaskFlow – Team Task Manager

A modern, full-stack **Team Task Manager** built with **Next.js 16**, featuring a **drag-and-drop Kanban board**, **role-based access control (RBAC)**, and a sleek **dark-mode UI** with glassmorphism design.

![Tech Stack](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=flat-square&logo=tailwindcss)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-DB-4169E1?style=flat-square&logo=postgresql)

---

## ✨ Features

- **🔐 Authentication** – Signup & Login with hashed passwords (NextAuth + bcrypt)
- **👥 RBAC** – Admin and Member roles with strict permission enforcement
- **📊 Dashboard** – Task overview with status summary and overdue task alerts
- **📋 Kanban Board** – Drag-and-drop task management with instant API updates (dnd-kit)
- **🏗️ Project Management** – Create projects, manage team members, assign tasks
- **📱 Responsive UI** – Beautiful dark-mode design with glassmorphism, works on all devices
- **⚡ REST APIs** – Full CRUD with backend validation and role-based guards

---

## 🛠️ Tech Stack

| Layer        | Technology                       |
|-------------|----------------------------------|
| Framework   | Next.js 16 (App Router)          |
| Frontend    | React 19, TailwindCSS 4          |
| Auth        | NextAuth.js v4 (Credentials)     |
| ORM         | Prisma                          |
| Database    | PostgreSQL                       |
| DnD         | @dnd-kit/core + @dnd-kit/sortable|
| Hashing     | bcryptjs                         |

---

## 📂 Project Structure

```
team-task-manager/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.js                # Seed data with demo users
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.js
│   │   │   ├── signup/route.js
│   │   │   ├── projects/route.js
│   │   │   ├── projects/[id]/route.js
│   │   │   ├── projects/[id]/members/route.js
│   │   │   ├── projects/[id]/tasks/route.js
│   │   │   ├── tasks/route.js
│   │   │   └── tasks/[id]/route.js
│   │   ├── dashboard/page.js
│   │   ├── login/page.js
│   │   ├── signup/page.js
│   │   ├── projects/page.js
│   │   ├── projects/[id]/page.js   # ← Kanban Board
│   │   ├── layout.js
│   │   ├── page.js
│   │   └── globals.css
│   ├── components/
│   │   ├── KanbanBoard.js     # DnD Kanban component
│   │   ├── Navbar.js          # Responsive navigation
│   │   └── Providers.js       # NextAuth SessionProvider
│   └── lib/
│       ├── auth.js            # NextAuth config
│       └── prisma.js          # Prisma singleton
├── .env.example
├── package.json
└── README.md
```

---

## 🚀 Local Setup

### Prerequisites

- **Node.js** v18+
- **PostgreSQL** running locally (or use a cloud provider like Supabase/Neon)
- **npm**

### 1. Clone & Install

```bash
git clone <repo-url>
cd team-task-manager
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://user:password@localhost:5432/taskflow?schema=public"

# NextAuth (generate a secret: openssl rand -base64 32)
NEXTAUTH_SECRET="your-super-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Setup Database

```bash
# Generate Prisma client + push schema to DB
npm run db:generate
npm run db:push

# Seed demo data (optional)
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Credentials (after seeding)

| Role   | Email               | Password   |
|--------|---------------------|------------|
| Admin  | admin@taskflow.com  | admin123   |
| Member | alice@taskflow.com  | member123  |
| Member | bob@taskflow.com    | member123  |

---

## 📡 REST API Documentation

All endpoints require authentication via NextAuth session (cookie-based).

### Auth

| Method | Endpoint         | Description          | Auth  |
|--------|------------------|----------------------|-------|
| POST   | `/api/signup`    | Register new user    | No    |
| POST   | `/api/auth/signin` | NextAuth login    | No    |

**POST `/api/signup`**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass",
  "role": "ADMIN"  // or "MEMBER" (default)
}
```

---

### Projects

| Method | Endpoint                         | Description            | Role     |
|--------|----------------------------------|------------------------|----------|
| GET    | `/api/projects`                  | List user's projects   | Any      |
| POST   | `/api/projects`                  | Create project         | ADMIN    |
| GET    | `/api/projects/:id`              | Get project details    | Owner/Member |
| PUT    | `/api/projects/:id`              | Update project         | Owner    |
| DELETE | `/api/projects/:id`              | Delete project         | Owner    |

**POST `/api/projects`** (Admin only)
```json
{
  "name": "My Project",
  "description": "Optional description"
}
```

---

### Members

| Method | Endpoint                         | Description          | Role     |
|--------|----------------------------------|----------------------|----------|
| POST   | `/api/projects/:id/members`      | Add member           | Owner    |
| DELETE | `/api/projects/:id/members`      | Remove member        | Owner    |

**POST `/api/projects/:id/members`**
```json
{ "email": "alice@example.com" }
```

**DELETE `/api/projects/:id/members`**
```json
{ "userId": "cuid..." }
```

---

### Tasks

| Method | Endpoint                         | Description              | Role           |
|--------|----------------------------------|--------------------------|----------------|
| GET    | `/api/tasks`                     | All user's tasks         | Any            |
| GET    | `/api/projects/:id/tasks`        | Tasks for a project      | Any            |
| POST   | `/api/projects/:id/tasks`        | Create task              | Project Owner  |
| PATCH  | `/api/tasks/:id`                 | Update task              | Owner/Assignee |
| DELETE | `/api/tasks/:id`                 | Delete task              | Project Owner  |

**POST `/api/projects/:id/tasks`** (Project Admin only)
```json
{
  "title": "Implement feature X",
  "description": "Details here",
  "dueDate": "2026-05-15",
  "assigneeId": "cuid...",
  "status": "TODO"
}
```

**PATCH `/api/tasks/:id`**
- **Members** can only update `status`: `"TODO"`, `"IN_PROGRESS"`, `"DONE"`
- **Admins** can update all fields: `title`, `description`, `status`, `dueDate`, `assigneeId`

```json
{ "status": "IN_PROGRESS" }
```

---

## 🎯 RBAC Summary

| Action                    | ADMIN | MEMBER |
|---------------------------|-------|--------|
| Create project            | ✅     | ❌      |
| Delete project            | ✅     | ❌      |
| Add/remove team members   | ✅     | ❌      |
| Create tasks              | ✅     | ❌      |
| Delete tasks              | ✅     | ❌      |
| Assign tasks              | ✅     | ❌      |
| Update any task field      | ✅     | ❌      |
| Update own task status    | ✅     | ✅      |
| View assigned projects    | ✅     | ✅      |
| Drag tasks on Kanban      | ✅     | ✅      |
| View dashboard            | ✅     | ✅      |

---

## 🌟 Standout Feature: Kanban Board

The project view includes a **drag-and-drop Kanban board** built with `@dnd-kit`:

- **Three columns**: To Do → In Progress → Done
- **Instant updates**: Dragging a task between columns triggers a `PATCH /api/tasks/:id` call
- **Optimistic UI**: Status updates instantly with automatic rollback on failure
- **Overdue highlighting**: Overdue tasks display a pulsing red "Overdue" badge
- **Smooth animations**: Drag overlay with rotation and scale effects

---

## 📜 License

MIT
