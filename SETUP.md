# Docyra — Local Setup & Execution Guide

Follow these steps to run the complete Docyra ecosystem on your local machine from scratch.

---

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js**: `v20.x` or higher (verify with `node -v`)
- **npm**: `v10.x` or higher (verify with `npm -v`)
- **Git**: (verify with `git -v`)
- **MongoDB**: Community Server running locally on `mongodb://localhost:27017` or a cloud MongoDB Atlas URI.

---

## Step 1: Clone the Repository

```bash
git clone https://github.com/EL-STRIX/Docyra.git
cd Docyra
```

---

## Step 2: Configure & Start the Backend

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy the example environment file:
   ```bash
   # Windows PowerShell
   Copy-Item .env.example .env

   # Linux / macOS
   cp .env.example .env
   ```
   *(The default `.env.example` comes pre-configured for local development on port `5000` and `mongodb://localhost:27017/docyra`).*

4. Seed the database with sample clinics, doctors, admins, and availability:
   ```bash
   npm run seed
   ```

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend API will start at: **`http://localhost:5000`**  
   Health check endpoint: **`http://localhost:5000/api/v1/health`**

---

## Step 3: Start the Patient Portal (React)

Open a **new terminal tab or window**:

1. Navigate to the `frontend-react` directory:
   ```bash
   cd frontend-react
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   # Windows PowerShell
   Copy-Item .env.example .env

   # Linux / macOS
   cp .env.example .env
   ```
   *(Defaults to `VITE_API_BASE_URL=http://localhost:5000/api/v1` and `VITE_SOCKET_URL=http://localhost:5000`)*

4. Start the React development server:
   ```bash
   npm run dev
   ```
   The Patient Portal will be running at: **`http://localhost:5173`**

---

## Step 4: Start the Operations Portal (Angular)

Open another **new terminal tab or window**:

1. Navigate to the `frontend-angular` directory:
   ```bash
   cd frontend-angular
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Angular portal server:
   ```bash
   npm start
   ```
   *(Or `npm run dev` to explicitly bind to port `4200`)*

   The Operations Portal will be running at: **`http://localhost:4200`**

---

## Portal Access & Roles

Docyra operates with role-based portal separation:

- **Patient Portal (`frontend-react`)**: Public discovery, patient registration, profile management, and appointment bookings. New users can create an account via the Registration page.
- **Operations Portal (`frontend-angular`)**: Administrative and clinical operations for verified Doctors, Clinic Administrators, and Platform Administrators.

> [!NOTE]
> Patient accounts operate exclusively through the **Patient Portal**.  
> Doctor, Clinic Admin, and Platform Admin accounts operate through the **Operations Portal**. Accounts and credentials are created and managed by authorized system administrators.

---

## Verifying the Build & Running Tests

### Backend Unit & Integration Tests
Runs all 10 automated test suites (104 tests) using Jest and an isolated in-memory MongoDB server:
```bash
cd backend
npm test
npm run lint
```

### Patient App (React) Production Build & Lint
```bash
cd frontend-react
npm run lint
npm run build
```

### Operations Portal (Angular) Production Build & Tests
```bash
cd frontend-angular
npm run lint
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

---

## Common Troubleshooting

- **Port in Use (`EADDRINUSE`)**: If port `5000`, `5173`, or `4200` is already in use, stop previous Node background instances or close lingering terminals.
- **MongoDB Connection**: Ensure your MongoDB service is running (`mongod` or Docker container) before starting the backend server or running `npm run seed`.

---

## Production Deployment Architecture

Docyra is configured for split cloud deployment:

- **Database**: MongoDB Atlas (replica set required for atomic booking transactions)
- **Backend API (`backend/`)**: Persistent Node.js host (e.g., Render) supporting Express REST + Socket.IO WebSockets, with `ALLOWED_ORIGINS` configured for the frontend origins and `trust proxy` enabled
- **Frontends (`frontend-react/` & `frontend-angular/`)**: Static SPA hosting (e.g., Vercel) using the included `vercel.json` rewrite rules

