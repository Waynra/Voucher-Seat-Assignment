# SkyVoucher - Airline Voucher Seat Assignment Application

SkyVoucher is a premium web application built for an airline promotional campaign. It allows airline crew members to assign exactly 3 unique, random, non-repeating seats based on the selected aircraft type. The application prevents duplicate voucher allocations for the same flight number on the same date.

## Technology Stack

- **Frontend**: React (Vite, Tailwind CSS, Google Fonts, Custom Glassmorphism UI)
- **Backend**: PHP Laravel 11.x (REST API, Service classes, Eloquent ORM, Feature Tests)
- **Database**: SQLite

---

## Folder Structure

```
project/
├── frontend/          # React application (Vite)
├── backend/           # Laravel application
├── docker-compose.yml # Docker multi-container orchestrator
└── README.md          # Project documentation
```

---

## Option 1: Local Development Setup

### Prerequisites
- **PHP 8.2+** (with SQLite extension enabled)
- **Composer** (v2+)
- **Node.js** (v18+) & **npm**

### Step 1: Backend Setup (Laravel)
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   composer install
   ```
3. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```
4. Generate the application key:
   ```bash
   php artisan key:generate
   ```
5. Configure the SQLite database path in `.env` (Use absolute path. Forward slashes are recommended to avoid escape character issues):
   ```ini
   DB_CONNECTION=sqlite
   DB_DATABASE="C:/absolute/path/to/project/backend/database/vouchers.db"
   ```
6. Create the SQLite database file:
   - On Windows (PowerShell):
     ```powershell
     New-Item -ItemType File -Path "database/vouchers.db" -Force
     ```
   - On Linux/macOS:
     ```bash
     touch database/vouchers.db
     ```
7. Run the migrations:
   ```bash
   php artisan migrate
   ```
8. Start the Laravel development server:
   ```bash
   php artisan serve
   ```
   The backend will be running on `http://localhost:8000`.

### Step 2: Frontend Setup (React)
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   The frontend will be running on `http://localhost:5173`.

---

## Option 2: Docker Setup (Bonus Point)

A `docker-compose.yml` file is provided to start the entire environment automatically.

1. Ensure Docker Desktop is installed and running.
2. In the project root, run:
   ```bash
   docker-compose up --build
   ```
3. Docker will build the containers, run migrations, and spin up:
   - Frontend at `http://localhost:5173`
   - Backend at `http://localhost:8000`

---

## Running Tests

To run the suite of feature tests verifying validator rules, aircraft seat layouts, and duplicate prevention:

```bash
cd backend
php artisan test
```
