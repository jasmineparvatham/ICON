# ICON - Idea Collaboration Network

## Overview
ICON (Idea Collaboration Network) is a full-stack collaborative project management platform designed to empower teams to build, manage, and communicate efficiently. It provides a centralized workspace architecture where teams can create projects, assign tasks, share dynamic documentation, and collaborate using powerful role-based access control (RBAC). 

With a rich integration of real-time chat channels, collaborative tables, and Kanban boards, ICON ensures seamless team synergy from the brainstorming phase all the way to project delivery.

---

## Features
- **Authentication & Security:** Secure JWT-based authentication and protected API routes.
- **User Profiles & Discovery:** Search for collaborators, discover public projects, and manage personal portfolios.
- **Team Management:** Create teams, assign roles, and onboard members via a streamlined workflow.
- **Project & Workspace Architecture:** Dedicated isolated workspaces for every project.
- **Task Management:** Interactive Kanban boards (To Do, In Progress, Review, Done) with drag-and-drop support.
- **Documentation System:** Rich text editors to create, update, and manage project notes and documentation.
- **File Management:** Secure file uploads, resource sharing, and storage tracking.
- **Collaborative Tables:** Spreadsheet-like tables integrated directly into the workspace for data management.
- **Real-time Communication Channels:** 
  - Multiple chat channels per project.
  - Dedicated Discussion threads.
  - Instant socket-based message delivery.
- **Notifications & Activity Tracking:** Stay updated with real-time push notifications and a comprehensive project activity timeline.
- **Advanced RBAC:** Strict Role-Based Access Control enforcing permissions at both the project and channel levels.

---

## Technology Stack

### Frontend
- **Framework:** React.js
- **Build Tool:** Vite
- **Styling:** CSS Modules / TailwindCSS
- **Real-time:** Socket.io-client
- **State & Routing:** Context API, React Router DOM

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (via Mongoose)
- **Real-time Engine:** Socket.io
- **Authentication:** JSON Web Tokens (JWT) & bcryptjs
- **File Uploads:** Multer

---

## System Architecture

ICON operates on a decoupled client-server architecture, prioritizing real-time synchronization and secure data access:

```mermaid
graph TD
    Client[React Frontend] -->|REST API / HTTP| API[Express API Gateway]
    Client -->|WebSockets| Socket[Socket.io Server]
    
    API --> Auth[Authentication Service]
    API --> RBAC[Authorization / RBAC Middleware]
    API --> Controllers[Resource Controllers]
    
    Socket --> RoomMgr[Channel & Room Manager]
    
    Controllers --> DB[(MongoDB)]
    RoomMgr --> DB
```

1. **Frontend:** React consumes RESTful endpoints for CRUD operations and establishes a persistent WebSocket connection for live updates (chat, notifications).
2. **Backend Services:** Express routes incoming HTTP traffic through strict authentication and RBAC middleware before reaching the controllers.
3. **Database:** MongoDB stores relational-like data utilizing Mongoose schemas with deep population strategies for Workspaces, Projects, and Teams.

---

## Role-Based Access Control (RBAC)
ICON features a robust 6-tier RBAC system ensuring that users only have access to authorized resources.

- **Owner:** Full project control, including deletion and advanced settings.
- **Admin:** Can manage members, create channels, and oversee all workspace modules.
- **Lead:** Can manage tasks, documentation, and guide team workflows.
- **Editor:** Can create and edit content (tasks, files, tables) within the workspace.
- **Member:** Can view the workspace and participate in communication channels.
- **Viewer:** Read-only access to the workspace.

*Permissions are strictly verified at the backend middleware level before any database transaction.*

---

## Project Structure

```text
ICON51/
├── backend/                  # Node.js / Express Server
│   ├── config/               # Database and environment configurations
│   ├── controllers/          # Business logic and request handling
│   ├── middleware/           # JWT verification and RBAC enforcement
│   ├── models/               # Mongoose schemas
│   ├── routes/               # API endpoints
│   ├── utils/                # Helper functions
│   └── server.js             # Application entry point & Socket server
│
├── frontend/                 # React Application
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── components/       # Reusable UI components & Workspace modules
│   │   ├── context/          # React Context (Auth, Theme)
│   │   ├── pages/            # Page-level components
│   │   └── App.jsx           # Main routing layer
```

---

## Installation Guide

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (Local instance or MongoDB Atlas)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/ICON.git
cd ICON
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Configure your `.env` file (see Environment Variables below).
```bash
npm start
```
*The backend will run on `http://localhost:5000`.*

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
*The frontend will run on `http://localhost:5173`.*

---

## Environment Variables
Create a `.env` file in the `backend/` directory with the following keys. **Never commit this file to version control.**

```env
PORT=
MONGO_URI=
JWT_SECRET=
NODE_ENV=
```

---

## Screenshots

*(Placeholders for future portfolio screenshots)*

- **Dashboard:** `[Insert Dashboard Image]`
- **Workspace Overview:** `[Insert Workspace Image]`
- **Kanban Task Board:** `[Insert Task Board Image]`
- **Real-time Communication:** `[Insert Chat/Channels Image]`
- **RBAC Settings:** `[Insert RBAC Config Image]`

---

## Future Scope
- **OAuth Integration:** Sign in with Google / GitHub.
- **Video Conferencing:** Built-in WebRTC video channels.
- **Advanced Analytics:** Burndown charts and productivity metrics.
- **Mobile Application:** React Native client for on-the-go collaboration.

---

## License
Distributed under the MIT License. See `LICENSE` for more information.
