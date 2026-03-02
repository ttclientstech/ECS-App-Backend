# ECS Delivery and Dispatch Management Backend

This is the Node.js / Express backend for the ECS Delivery and Dispatch Management platform. It supports an Admin Web Panel and a Driver Mobile App.

## Features

- **Authentication:** JWT-based role authentication (Admin/Driver).
- **Admin Panel:** Manage drivers, create jobs, assign jobs, update status, view logs and performance.
- **Driver App:** View assigned jobs, update location data (check-in/out), upload delivery signatures and photos.
- **Document Management:** Multi-part file upload support internally linked to jobs using `multer`.
- **Audit Logs:** Activity tracking for critical actions.

## Tech Stack
- Node.js & Express.js
- MongoDB & Mongoose
- JSON Web Token (JWT)
- Bcrypt.js (Password validation)
- Multer (Local File System)

## Prerequisites

- Node.js (v14+)
- MongoDB Atlas cluster URL (or local MongoDB).

## Installation

1. Install dependencies
   ```bash
   npm install
   ```

2. Environment Variables
   Create a `.env` file in the root based on `.env.example`.
   ```bash
   PORT=5000
   # Replace the MONGO_URI below with your actual MongoDB Atlas connection string
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/ecs_delivery_db?retryWrites=true&w=majority
   JWT_SECRET=your_jwt_secret_here
   JWT_EXPIRES_IN=30d
   ```

3. Run the Server
   ```bash
   # Make sure you have whitelisted your IP address in MongoDB Atlas Network Access
   
   # Run in development mode (nodemon)
   npm run server
   
   # Run in production
   npm start
   ```

## Setup - First Run (Bootstrap Admin)

Since there is no public registration, you must create the initial Admin user manually. 
**Note:** Since you have switched to a new MongoDB Atlas database, the database is currently empty. You will need to run this setup step again to create your Admin account in the new database.

Send a POST request to: `https://ecs-app-backend.vercel.app/api/auth/setup-admin`
With a JSON Body:
```json
{
  "name": "System Admin",
  "email": "admin@ecs.com",
  "password": "securepassword123"
}
```
*Note: This route automatically closes once an admin user exists in the database.*

## API Endpoints List

**Base URL for Postman:** `https://ecs-app-backend.vercel.app`

### Auth (`/api/auth`)
- `POST /login` - Login for Admin & Driver
- `GET /profile` - Get logged-in user profile
- `POST /setup-admin` - Seed first admin account

### Admin (`/api/admin`) *(Requires Admin Token)*
- `GET /drivers` - Get all drivers
- `POST /drivers` - Create driver
- `GET /jobs` - List all jobs
- `POST /jobs` - Create new job
- `PUT /jobs/:id` - Update job details
- `DELETE /jobs/:id` - Remove job
- `POST /jobs/:id/assign` - Assign a driver to a job
- `POST /jobs/:id/documents` - Upload an admin document
- `GET /reports/logs` - Admin activity history
- `GET /reports/driver-performance` - Summarized driver statistics

### Driver (`/api/driver`) *(Requires Driver Token)*
- `GET /jobs` - See exclusively assigned jobs
- `POST /jobs/:id/start` - Mark transit status & save GPS
- `POST /jobs/:id/complete` - Mark delivered & save GPS
- `POST /jobs/:id/proof` - Upload mobile photo/signature file

## Directory Structure
- `config/` - Database connection
- `controllers/` - Logic for all requests
- `middleware/` - Auth guards, upload parser, error wrapping
- `models/` - Mongoose schemas
- `routes/` - Express Router setups
- `utils/` - Shared services
- `uploads/` - Automatically generated space for file storage
