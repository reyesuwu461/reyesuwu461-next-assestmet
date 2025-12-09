# 🎫 HelpDeskPro - Support Ticket Management System

HelpDeskPro is a comprehensive help desk solution designed to centralize and optimize support request management. Built with Next.js, TypeScript, and Prisma, it provides a robust platform for tracking, managing, and resolving customer support tickets.

## 📋 System Overview

HelpDeskPro is a support/ticketing system that enables:

- **Centralized ticket management**: All support tickets in one place
- **Differentiated roles**: Permission system for Clients and Agents
- **Real-time tracking**: Monitor ticket status from creation to closure
- **Bidirectional communication**: Comment system to keep conversations organized
- **Metrics and analytics**: Dashboard with performance statistics and response times
- **Modern interface**: Optimized UI/UX with dark mode and smooth animations

## 🔧 Prerequisites

Before starting, make sure you have installed:

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **npm, yarn, pnpm or bun** - Package manager
- **Git** - To clone the repository

### Environment Variables

The system requires the following environment variables for database connection:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

> **Note**: For production, it's recommended to use PostgreSQL or MySQL instead of SQLite.

## 🚀 Steps to Clone, Configure and Run the Project

### 1. Clone the Repository

```bash
git clone <REPOSITORY_URL>
cd nextapp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```bash
cp .env.example .env.local
```

Edit the `.env.local` file with your credentials:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="generate-a-secure-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Initialize the Database

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init
```

### 5. (Optional) Seed the Database with Test Data

```bash
npm run seed
```

This will create sample users:
- **Agent**: agent@example.com / password123
- **Client**: user@example.com / password123

### 6. Run the Development Server

```bash
npm run dev
```

### 7. Open the Application

Open your browser and visit: [http://localhost:3000](http://localhost:3000)

## 📸 Screenshots of Main Workflow

### 🎫 Ticket Creation (Client)

![Ticket Creation](./screenshots/create-ticket.png)

**Workflow:**
1. Client logs into the system
2. Navigates to "Tickets" → "Create New Ticket"
3. Completes the form with:
   - Ticket title
   - Detailed problem description
   - Priority (Low, Medium, High)
   - Category (Technical, Billing, General)
4. Submits the ticket
5. Receives confirmation with unique ticket number

### 🎯 Ticket Management (Agent)

![Ticket Management](./screenshots/manage-ticket.png)

**Workflow:**
1. Agent sees all tickets in their dashboard
2. Selects a ticket to manage
3. Can perform the following actions:
   - Assign ticket to themselves or another agent
   - Change status (Open → In Progress → Resolved → Closed)
   - Modify priority
   - Add public comments
   - Add internal notes (visible only to agents)
4. Client receives notifications of changes

### 💬 Comments View

![Comments View](./screenshots/comments-view.png)

**Workflow:**
1. Both clients and agents can view the complete comment history
2. Comments display:
   - Comment author
   - Date and time
   - Message content
   - Internal note indicator (agents only)
3. Real-time response system
4. New comment notifications

## 🎨 Technology Stack

- **Frontend:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS + Framer Motion
- **Database:** SQLite (development) / PostgreSQL (production) with Prisma ORM
- **Authentication:** NextAuth.js with bcrypt
- **UI/UX:** Custom components with dark mode
- **Validation:** Zod + React Hook Form

## 👥 User Roles

### 👤 CLIENT
- Create support tickets
- View their own tickets
- Add comments to their tickets
- Track ticket status
- Personal dashboard with statistics

### 🎫 AGENT
- All CLIENT permissions
- View all system tickets
- Assign tickets
- Change ticket status and priority
- Add internal notes
- Create new clients
- Dashboard with advanced metrics:
  - Tickets by status
  - Unassigned tickets
  - Average response time
  - Average resolution time

## 📊 Ticket States

```
OPEN → IN_PROGRESS → RESOLVED → CLOSED
```

- **OPEN**: New ticket, awaiting assignment
- **IN_PROGRESS**: Agent actively working on the ticket
- **RESOLVED**: Issue resolved, awaiting client confirmation
- **CLOSED**: Ticket closed and archived

## 🔐 Security Features

- ✅ Secure authentication with NextAuth.js
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ Session management
- ✅ Protected API routes
- ✅ Client and server-side data validation

## 📝 Available Scripts

```bash
npm run dev          # Development server
npm run build        # Build for production
npm run start        # Production server
npm run seed         # Seed database with test data
npm run lint         # Run ESLint
npx prisma studio    # Open Prisma Studio (DB GUI)
```

## 👨‍💻 Developer Information

- **Name:** Samuel Reyes Castro
- **Clan:** Macondo
- **Email:** samuelreyescastro456@gmail.com
- **ID Document:** 1042246446

## 📄 License

This project is private and proprietary.

## 🤝 Support

For issues or questions, create a support ticket within the application or contact your system administrator.
