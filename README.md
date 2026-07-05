# Gourmet Reserve - Restaurant Reservation Management System

A premium, full-stack dining table reservation system featuring a customer portal for booking and managing reservations, and an administrative console for overseeing bookings, filtering reservations, and managing the floorplan tables.

The application features a luxury gold-amber dark theme designed to provide a premium user experience.

---

## Technical Stack
- **Frontend**: React (JavaScript/JSX), Vite, React Router, Axios, Lucide Icons, and Vanilla CSS.
- **Backend**: Node.js with Express and TypeScript.
- **Database**: MongoDB (Mongoose ORM).
- **Authentication**: Stateless JSON Web Token (JWT) verification.

---

## Setup & Running Instructions

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB running locally on port `27017` (e.g. `mongodb://localhost:27017/restaurant-reservation`)

### 1. Backend Setup
1. Open a terminal in the `backend` directory:
   ```bash
   cd backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Copy or check the configuration in `.env` (a pre-configured `.env` is provided with port `5001` and a fallback JWT secret).
4. Run the automated table allocation simulator tests to verify database connections:
   ```bash
   npx ts-node src/test-allocation.ts
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *Note: On connection, the backend will automatically seed default tables (Tables 1-6 with capacities ranging from 2 to 8 guests) and two default accounts (see Quick Access credentials below).*

### 2. Frontend Setup
1. Open a new terminal in the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173/`.

---

## Seeded Test Accounts

To log into the system, you can use the pre-seeded accounts:
- **Customer Account**:
  - Email: `customer@restaurant.com`
  - Password: `customer123`
- **Administrator Account**:
  - Email: `admin@restaurant.com`
  - Password: `admin123`

---

## Core System Architecture & Logic

### 1. Reservation & Table Allocation Logic
Table allocation follows a seating optimization algorithm to prevent double-bookings, overlaps, and waste of table capacity:
1. **Capacity Filtering**: The system retrieves all active tables whose capacity is greater than or equal to the requested number of guests.
2. **Conflict Checking**: The system queries existing reservations for the requested Date and Time Slot whose status is `confirmed`. Any table currently assigned to these reservations is flagged as unavailable.
3. **Table Subtraction**: The system filters the eligible tables to exclude the currently reserved table IDs.
4. **Seating Optimization**: If multiple tables are available, the system sorts them by capacity in ascending order (with alphabetical name tie-breakers). The table with the **smallest sufficient capacity** is selected. For example, a party of 2 will be allocated a 2-seater table (Table 1) instead of an 8-seater table (Table 6), keeping the larger table open for a larger group.
5. **Reallocation on Edit**: When an administrator modifies a booking's date, time slot, or guest count, the system recalculates availability using the same algorithm but excludes the current reservation's ID to prevent the booking from clashing with itself.

### 2. Role-Based Access Control (RBAC)
- **State Preservation**: The token is stored in the user's `localStorage` and sent on every API request in the `Authorization` header.
- **Frontend Guards**:
  - Unauthenticated users trying to access `/customer` or `/admin` are immediately redirected to `/login`.
  - Authenticated users with the `customer` role are blocked from the `/admin` view and redirected to `/customer`.
  - Authenticated users with the `admin` role are blocked from the `/customer` view and redirected to `/admin`.
- **Backend Authorization Middleware**:
  - The `authenticateToken` middleware verifies JWT validity and populates `req.user`.
  - The `authorizeRoles('admin')` middleware blocks endpoints (e.g. creating/updating tables, listing all reservations) for non-admin tokens with a `403 Forbidden` response.

---

## Known Limitations
1. **Fixed Time Slots**: Reservations are restricted to four pre-defined 2-hour slots rather than custom times.
2. **Local Memory Caching**: The JWT tokens are persisted in `localStorage` which is vulnerable to XSS if security measures are not configured (standard for prototype assignments).
3. **No Over-booking Buffers**: There is no buffer time configured between slots; bookings transition immediately from one slot to the next.

---

## Areas for Improvement with Additional Time
1. **Dynamic Seating Merging**: Implement logic to combine multiple small adjacent tables to accommodate very large groups (e.g. merging two 2-seaters for a party of 4 if no 4-seaters are available).
2. **Interactive Floorplan Map**: A visual drag-and-drop floorplan canvas (e.g., SVG-based) showing real-time table occupancy status.
3. **Notification Service**: Automatic email notifications (via nodemailer or SendGrid) for booking confirmations, changes, or cancellations.
4. **Refresh Tokens**: Implement secure cookie-based JWT sessions with token rotation instead of persistent localStorage tokens.
