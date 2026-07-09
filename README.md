# ICON — Idea Connect

## Problem
Students and project teams often manage collaboration, communication, documentation, and workflows across disconnected tools. Moving between different platforms for chat, task tracking, and file sharing creates friction and scatters important project context.

## Solution
ICON provides a unified environment where users can discover collaborators, create teams, manage projects, organize resources, and communicate within dedicated workspaces.

## Core Modules

### Collaboration
- User discovery
- Teams
- Invitations
- Collaboration requests

### Project Management
- Project workspaces
- Task management
- Documentation
- File management
- Collaborative tables

### Communication
- Chat channels
- Discussions
- Notifications

### Security
- Authentication
- Role-Based Access Control

## Features

- **Authentication & Profiles:** Secure authentication using JWT-based sessions with protected API routes. Personal profiles contain skills, interests, and external links.
- **Team Management:** Create teams, assign roles, and onboard members seamlessly.
- **Project Workspaces:** Dedicated modular workspaces for isolated project management.
- **Task Management:** Visual task management boards with status-based workflow and drag-and-drop organization.
- **Documentation System:** Markdown-based documentation with live preview.
- **File Management:** Project file management with upload tracking.
- **Collaborative Tables:** Integrated spreadsheet-like tables for managing structured project data.
- **Real-time Communication:** 
  - Multiple chat channels per project.
  - Dedicated Discussion threads.
  - Instant socket-based message delivery.
- **Notifications & Tracking:** Real-time notification and activity updates across the workspace.

## Technology Stack

### Frontend
- React
- Vite
- React Router
- Socket.io Client

### Backend
- Node.js
- Express
- Socket.io
- JWT Authentication
- Multer

### Database
- MongoDB
- Mongoose

## Engineering Highlights

- MongoDB schema design using Mongoose references for users, teams, projects, and workspace resources
- Modular backend architecture using controllers, routes, and models
- Component-based React frontend architecture
- Real-time communication using Socket.io
- Hierarchical RBAC authorization system
- Project-level and channel-level permission enforcement

## Technical Challenges Addressed

- Designing modular workspace architecture
- Implementing hierarchical authorization
- Managing isolated real-time communication rooms
- Maintaining modular backend services
- Connecting multiple collaboration modules into one workflow

## Role-Based Access Control (RBAC)

ICON uses hierarchical authorization: Project-level permissions + Channel-level communication permissions. Permissions are enforced through backend authorization middleware and channel-level permission checks.

| Role | Responsibilities |
|---|---|
| **Owner** | Complete control over project settings, members, and resources. |
| **Admin** | Manage members, channels, and workspace configuration. |
| **Lead** | Coordinate tasks and workflow activities. |
| **Editor** | Modify project resources such as documents, files, and tables. |
| **Member** | Participate in collaboration and update assigned work. |
| **Viewer** | Read-only access without modification privileges. |

## Requirements

- Node.js
- npm
- MongoDB Local or MongoDB Atlas
- Git

## Installation Guide

### 1. Clone the Repository
```bash
git clone https://github.com/jasmineparvatham/ICON.git
cd ICON
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory. **A MongoDB connection is required.** 
Environment variables should only list names. Secrets must never be committed.
```env
PORT=
MONGO_URI=
JWT_SECRET=
NODE_ENV=
```

Start the backend server:
```bash
npm start
```
*The backend runs on `http://localhost:5000`*

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
*The frontend runs on `http://localhost:5173`*

## Project Structure
```text
ICON/
├── backend/                  
│   ├── config/               
│   ├── controllers/          
│   ├── middleware/           
│   ├── models/               
│   ├── routes/               
│   ├── utils/                
│   └── server.js             
│
├── frontend/                 
│   ├── public/               
│   ├── src/
│   │   ├── components/
│   │   │   └── workspace/    
│   │   ├── context/          
│   │   ├── pages/            
│   │   └── App.jsx           
```

## Screenshots

### Dashboard
![Dashboard](ICONFLOWSCREENSHOTS/Dashboard.png)

### Project Workspace
![Project Workspace](ICONFLOWSCREENSHOTS/Projectworkspace.png)

### Task Management
![Task Management](ICONFLOWSCREENSHOTS/taskmanagement.png)

### Communication Channels
![Communication Channels](ICONFLOWSCREENSHOTS/communicationchannels.png)

### Team Collaboration
![Team Collaboration 1](ICONFLOWSCREENSHOTS/teamcollab1.png)

![Team Collaboration 2]
<p align="center">
  <img src="ICONFLOWSCREENSHOTS/teamcollab2.png" width="700"/>
</p>

## Future Scope

- Version history for project documentation and resources
- Advanced analytics for project progress and activity trends
- Enhanced collaboration workflows for larger teams
- Mobile application support

## License
Distributed under the MIT License. See `LICENSE` for more information.
