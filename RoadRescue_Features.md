# RoadRescue Connect - Project Documentation

## 1. Project Overview & Functionalities Added
RoadRescue Connect is a comprehensive platform built to bridge the gap between users needing immediate roadside assistance and service providers capable of fulfilling those requests. The architecture splits the system into a modern, responsive frontend client and a secure, scalable REST API backend.

**Core Functionalities Identified in this Project:**
- **Role-Based Accounts:** Distinct user flows and dashboards for Users, Service Providers, and Administrators.
- **Service Request Management:** Real-time generation, tracking, and updating of roadside assistance requests.
- **Provider Discovery & Assignment:** Capability for users to connect proactively with relevant nearby service providers.
- **Notifications System:** Automated alerts designed to keep users and providers synchronized dynamically.
- **Feedback & Rating System:** Review and rating model ensuring provider accountability and service quality.
- **Media Uploads:** Ability to upload pictures related to service cases or profile avatars.

---

## 2. Frontend Features
The frontend is built as a Single Page Application (SPA), emphasizing high performance, aesthetics, and user experience.

**Technologies Used:**
- **React 18 & TypeScript:** Core framework providing a component-based architecture with static typing.
- **Vite:** High-performance local development server and build tool.
- **Tailwind CSS & Shadcn UI:** For creating a dynamic, accessible, and stunning visual interface through reusable aesthetic components.
- **React Router DOM:** Used to implement seamless client-side routing.
- **State Management & Data Fetching:** **React Query** handles asynchronous state tracking and server cache syncing seamlessly.
- **Form Handling:** **React Hook Form** paired with **Zod** enables performant form state management and robust client-side validation.
- **Visuals & Charts:** Uses **Recharts** for admin data metrics and **Embla Carousel** for engaging, smooth content sliding and interfaces.

**Key Pages Implemented:**
- **Auth Flow:** `Login.tsx`, `Register.tsx`, `ProviderRegister.tsx`.
- **Dashboards:** `AdminDashboard.tsx`, `ProviderDashboard.tsx`, `UserRequests.tsx`.
- **Core App:** `Home.tsx`, `Services.tsx`, `ServiceRequest.tsx`, `ActiveRequest.tsx`, `Profile.tsx`, `Help.tsx`.

---

## 3. Backend Features
A robust and secure backend powering the logic and data layers of the frontend via RESTful architecture.

**Technologies Used:**
- **Node.js & Express.js:** Efficient JavaScript runtime matched with a minimal web framework to handle API requests.
- **TypeScript:** Ensuring type safety and enhanced maintainability.
- **Security Middlewares:** 
  - `bcryptjs` for secure password hashing.
  - `jsonwebtoken` (JWT) for stateless, secure user authentication.
  - `helmet` to set secure HTTP headers.
  - `cors` to control application access safely.
  - `express-rate-limit` for DDoS protection and spam prevention.
  - `express-mongo-sanitize` to prevent NoSQL injection vulnerabilities.
- **File Uploads:** Integration with `multer` and `cloudinary` to offload asset management securely to cloud storage.
- **Email Services:** `nodemailer` logic handles transactional communications.

---

## 4. Database Implementations (MongoDB Models)
Mongoose is utilized as the ODM to maintain specific schemas for data persistence and validation.

**Core Database Collections/Models:**
1. **User (`User.model.ts`):** 
   - Stores critical user details (name, email, secure password, role [user, provider, admin]).
   - Includes specific data segments related to user preferences and dynamic status.
2. **Service Request (`ServiceRequest.model.ts`):**
   - References Users and assigned Providers.
   - Saves locations, problem descriptions, and tracks status dynamically (pending, accepted, completed, etc.).
3. **Review/Rating (`Review.model.ts`):**
   - Connects users offering reviews to specific providers.
   - Holds rating points and written commentary.
4. **Notifications (`Notification.model.ts`):**
   - Tracks alerts tailored to specific users or providers, marking read/unread statuses.

---

## 5. API Endpoints
A completely separated MVC structure where route definitions lead cleanly to scoped controller actions supporting business logic:

1. **Authentication API (`/api/auth`):** Login, registration, token refreshes, and standard auth-control mechanics.
2. **User API (`/api/users`):** Viewing and editing self-profile data, metrics fetching.
3. **Provider API (`/api/providers`):** Provider verification logic, managing availability, querying local service offerings.
4. **Service Request API (`/api/requests`):** Creating assistance instances, updating statuses (accept/decline), fetching relevant requests by identity.
5. **Review API (`/api/reviews`):** Submitting feedback, listing historical rating content.
6. **Notification API (`/api/notifications`):** Managing the alert history explicitly assigned to the logged-in entity.
7. **Admin API (`/api/admin`):** General oversight loops checking system health, statistics mapping, and overarching system controls.

---

## 6. Development & Deployment Tools
- **Nodemon & ts-node:** Facilitates a strong developer experience efficiently reloading backend environments.
- **ESLint & Loggers:** Maintains strict code quality (`eslint`) and records application activity efficiently (`winston` or `morgan`).
