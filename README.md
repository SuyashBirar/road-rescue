# RoadRescue Connect - Full MERN Stack Platform

RoadRescue Connect has been fully migrated from a static TypeScript/React frontend into a robust, full-stack **MERN** (MongoDB, Express, React, Node.js) application. It provides real-time emergency roadside assistance coordination, leveraging WebSockets for live tracking, geospatial indexing for provider discovery, and a secure JWT-based authentication system.

## 🏗️ Architecture & Folder Structure

The project strictly follows the separation of frontend and backend concerns, and the backend relies on the Model-View-Controller (MVC) design pattern.

### Root Directory
- **`/server`**: Contains the Express backend API.
- **`/src`**: Contains the React JS/TS frontend.

### Mapping Original TypeScript Logic into MERN
1. **Mock Data to MongoDB Models**: The static placeholder variables (like providers lists and past requests) have been replaced with full Mongoose schemas (`User.model.ts`, `ServiceRequest.model.ts`, etc.).
2. **Local State to JWT Auth**: Previous frontend mock logins are now governed by a secure `/auth` REST API emitting HttpOnly cookies for refresh token rotation.
3. **Component Logic to API Controllers**: Rather than the frontend mocking the booking wait times, the React components now use **React Query** and **Axios** to hit isolated Express controllers (`request.controller.ts`) which validate inputs with **Zod** and execute complex MongoDB queries (like `$nearSphere` for location radius math).
4. **Polling to WebSockets**: React components like `ActiveRequest.tsx` previously used `setInterval`. This is now entirely event-driven via **Socket.io**, directly receiving driver coordination pulses from the Express server.

---

### Backend Folder Structure (`/server`)
```text
/server
 ├── /src
 │   ├── /config        # DB config, environment vars (Zod), NodeMailer, Socket.io
 │   ├── /controllers   # Business logic (Auth, Users, Providers, Requests, Admin)
 │   ├── /middleware    # JWT validation, Role Auth, Error boundaries, Multer uploads
 │   ├── /models        # Mongoose Data Schemas
 │   ├── /routes        # Express Routers mapped to controllers
 │   └── /utils         # Error formatting, Async wrappers, JWT generators
 ├── index.ts           # Primary entry point & Socket initialization
 ├── app.ts             # Express app setup and middleware pipeline
```

### Frontend Folder Structure (`/src`)
```text
/src
 ├── /api           # Axios interceptors hooking up automatic token refreshing
 ├── /components    # Reusable UI (Navbar, Layouts, MapPicker, FileUpload)
 ├── /context       # Global Auth and Socket.io React Contexts
 ├── /hooks         # Custom hooks (e.g. useGeoLocation)
 ├── /pages         # Top-level Page Views (Login, Dashboards, ActiveRequest tracking)
 ├── App.tsx        # React Router DOM V6 definitions
 └── main.tsx       # React root and React Query provider injection
```

---

## 🚀 Setup & Execution Instructions

### Prerequisites
- Node.js 20+
- MongoDB instance (Atlas or Local)
- Cloudinary Account (for Image Uploads)

### 1. Backend Setup
1. Open a terminal and navigate to `/server`:
   ```bash
   cd server
   npm install
   ```
2. Create a `.env` file inside `/server` using the environment variables defined in `src/config/env.ts` (e.g., `MONGODB_URI`, `JWT_ACCESS_SECRET`, `CLOUDINARY_API_KEY`).
3. Boot the backend server:
   ```bash
   npm run dev
   ```
   *The backend will run on `http://localhost:5000`.*

### 2. Frontend Setup
1. Open a new terminal and navigate to the project root:
   ```bash
   npm install
   ```
2. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173`.*

---

## 🔒 Post-Installation Checks
- Navigate to `http://localhost:5173` in your browser.
- Create an account using the **Sign Up** portal.
- Create a test Service Request to observe the location tracking and Cloudinary file uploads in action.
- Ensure your MongoDB collections are correctly populating.
