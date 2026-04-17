# ICON – Idea-CONnect Platform

A full-scale MERN stack collaborative project management platform combining the best features of GitHub, Discord, and WhatsApp.

## Implementation

The platform was built systematically from the ground up, ensuring a clean modular architecture and robust real-time capabilities. Below is the step-by-step implementation procedure detailing every major file and system introduced.

### Step 1: Initial Project & Environment Setup
- **Objective:** Establish the foundation for a MERN stack application.
- **Actions Taken:**
  - Initialized two separate directories: `frontend` (React + Vite) and `backend` (Node.js + Express).
  - Configured `package.json` files for both environments to handle essential dependencies: `mongoose`, `express`, `socket.io`, `bcryptjs`, and `jsonwebtoken` on the backend, and `axios`, `react-router-dom`, `socket.io-client`, and `react-icons` on the frontend.
  - Set up the MongoDB connection (`mongodb://127.0.0.1:27017/icon_platform`) via `backend/config/db.js`.
  - Secured environments using `.env` for the `JWT_SECRET` and MongoDB URI.

### Step 2: Backend Architecture & Database Schema Design
- **Objective:** Create strict schemas to maintain relational data integrity.
- **Files Added:**
  - `backend/models/User.js`: Schema for user profiles, credentials, and roles.
  - `backend/models/Project.js`: Schema linking creators, public/private tags, and member access roles (Admin, Lead, Editor, Member, Viewer).
  - `backend/models/Message.js`: Schema for persistent chat tracking, utilizing `chatId` and `chatModel` to differentiate between Project chats and User DMs.
  - `backend/models/Notification.js` & `Request.js`: Schemas for handling team invitations, join requests, and system alerts.

### Step 3: API Routing and Business Logic (Controllers)
- **Objective:** Handle core business logic securely via RESTful APIs.
- **Files Added:**
  - `backend/routes/authRoutes.js` & `backend/controllers/authController.js`: Handled user registration, login, password hashing, and JWT generation.
  - `backend/routes/projectRoutes.js` & `projectController.js`: Logic for creating projects, fetching personal dashboards (filtering by ownership), and serving public discovery lists.
  - `backend/routes/workspaceRoutes.js` & `workspaceController.js`: Logic for creating shared notes and updating resource links.
  - `backend/routes/requestRoutes.js` & `requestController.js`: Managed the flow of sending project invites and accepting/rejecting join requests.
  - **Security Middleware:** `backend/middleware/auth.js` (JWT verification) and `rbac.js` (Role-Based Access Control ensuring only Admins can edit project settings).

### Step 4: Frontend Design System & Global State Management
- **Objective:** Build a responsive, highly modern UI and persist authentication state.
- **Files Added:**
  - `frontend/src/index.css`: Designed a complete "Glassmorphism" dark-theme design system. Established global CSS variables for a curated color palette, typography, and reusable utility classes to avoid relying on external libraries.
  - `frontend/src/context/AuthContext.jsx`: Implemented the Context API to globally store the logged-in user and token, utilizing `localStorage` to keep users logged in across sessions.
  - `frontend/src/App.jsx`: Configured `react-router-dom` to handle routing, ensuring protected components redirect to the Login page if unauthenticated.

### Step 5: Frontend Pages and Interactive Components
- **Objective:** Build the interactive user interface.
- **Files Added:**
  - `frontend/src/components/Navbar.jsx`: Global navigation featuring an interactive Notification dropdown panel and a global search router.
  - `frontend/src/pages/Dashboard.jsx`: A personalized landing page displaying active metrics and project cards specifically linked to the logged-in user.
  - `frontend/src/pages/Discovery.jsx`: A search interface fetching `isPublic: true` projects and rendering user networking profiles.
  - `frontend/src/pages/ProjectPage.jsx`: The gateway interface to a project, featuring a live "Invite Member" search dropdown and a "Settings" configuration modal for Admins.
  - `frontend/src/pages/Profile.jsx`: Inline profile editing capabilities enabling users to update their bio and skills dynamically.

### Step 6: Real-time Workspace Collaboration (Socket.io)
- **Objective:** Enable instant team collaboration without page reloads.
- **Implementation inside `Workspace.jsx` and `server.js`:**
  - **Persistent Chat:** On mount, the frontend emits a `join_project` event. The backend instantly fetches historical chat messages from MongoDB and emits `load_messages` to populate the chat window. Every new message sent triggers a `Message.create()` database save before broadcasting.
  - **WhatsApp-Style UI:** The chat interface was styled via `Workspace.module.css` to feature right-aligned green bubbles for the sender and left-aligned dark bubbles for team members, with sender names explicitly rendered and auto-scrolling enforced via `useRef`.
  - **Live Synchronization:** Added event listeners for `trigger_workspace_refresh`. When a user successfully uploads a file or creates a note, it signals the backend to broadcast a refresh event to all other users currently in the project room, instantly updating their Notes and Files views.

### Step 7: File Upload System
- **Objective:** Allow team members to share documents securely.
- **Implementation:**
  - Added `backend/routes/uploadRoutes.js`.
  - Configured `multer` middleware to parse `multipart/form-data` and save files locally to the `backend/uploads` directory.
  - Configured Express (`app.use('/uploads', express.static)`) to serve these files directly to the frontend via clickable URLs mapped in the MongoDB workspace resource array.

### Complete Directory Structure

```text
ICON51/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── requestController.js
│   │   └── workspaceController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── rbac.js
│   ├── models/
│   │   ├── Message.js
│   │   ├── Notification.js
│   │   ├── Project.js
│   │   ├── Request.js
│   │   ├── User.js
│   │   └── Workspace.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── requestRoutes.js
│   │   ├── uploadRoutes.js
│   │   └── workspaceRoutes.js
│   ├── uploads/
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Discovery.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── ProjectPage.jsx
│   │   │   └── Workspace.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── Project_Report.md
└── Project_Report.docx
```
